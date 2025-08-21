import {
  createContext,
  useEffect,
  useContext,
  useReducer,
  useCallback,
} from "react";

const BASE_URL =
  import.meta.env.VITE_API_URL || "https://wanderworld-4.onrender.com";

const CitiesContext = createContext();

const initialState = {
  cities: [],
  isLoading: false,
  currentCity: {},
  error: "",
};

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true };

    case "cities/loaded":
      return {
        ...state,
        isLoading: false,
        cities: action.payload,
      };

    case "city/loaded":
      return { ...state, isLoading: false, currentCity: action.payload };

    case "city/created":
      return {
        ...state,
        isLoading: false,
        cities: [...state.cities, action.payload],
        currentCity: action.payload,
      };

    case "city/updated":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.map((city) =>
          city.id === action.payload.id ? { ...city, ...action.payload } : city
        ),
        currentCity:
          state.currentCity?.id === action.payload.id
            ? { ...state.currentCity, ...action.payload }
            : state.currentCity,
      };

    case "favorite/toggled":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.map((city) =>
          city.id === action.payload ? { ...city, favorite: !city.favorite } : city
        ),
        currentCity:
          state.currentCity?.id === action.payload
            ? { ...state.currentCity, favorite: !state.currentCity.favorite }
            : state.currentCity,
      };

    case "cities/imported":
      return {
        ...state,
        isLoading: false,
        cities: action.payload,
      };

    case "city/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity: {},
      };

    case "rejected":
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };

    default:
      throw new Error("Unknown action type");
  }
}

function CitiesProvider({ children }) {
  const [{ cities, isLoading, currentCity, error }, dispatch] = useReducer(
    reducer,
    initialState
  );

  useEffect(function () {
    async function fetchCities() {
      dispatch({ type: "loading" });

      try {
        const res = await fetch(`${BASE_URL}/cities`);
        const data = await res.json();
        dispatch({ type: "cities/loaded", payload: data });
      } catch {
        dispatch({
          type: "rejected",
          payload: "There was an error loading cities...",
        });
      }
    }
    fetchCities();
  }, []);

  const getCity = useCallback(
    async function getCity(id) {
      if (Number(id) === currentCity.id) return;

      dispatch({ type: "loading" });

      try {
        const res = await fetch(`${BASE_URL}/cities/${id}`);
        const data = await res.json();
        dispatch({ type: "city/loaded", payload: data });
      } catch {
        dispatch({
          type: "rejected",
          payload: "There was an error loading the city...",
        });
      }
    },
    [currentCity.id]
  );

  async function createCity(newCity) {
    dispatch({ type: "loading" });

    try {
      const res = await fetch(`${BASE_URL}/cities`, {
        method: "POST",
        body: JSON.stringify(newCity),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();

      dispatch({ type: "city/created", payload: data });
      // Ensure sidebar lists reflect latest server state
      const fresh = await fetch(`${BASE_URL}/cities`).then((r) => r.json());
      dispatch({ type: "cities/loaded", payload: fresh });
    } catch {
      dispatch({
        type: "rejected",
        payload: "There was an error creating the city...",
      });
    }
  }

  async function updateCity(id, updates) {
    dispatch({ type: "loading" });

    try {
      const res = await fetch(`${BASE_URL}/cities/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      dispatch({ type: "city/updated", payload: data });
    } catch {
      dispatch({
        type: "rejected",
        payload: "There was an error updating the city...",
      });
    }
  }

  async function toggleFavorite(id) {
    try {
      // Optimistic update
      dispatch({ type: "favorite/toggled", payload: id });
      const city = cities.find((c) => c.id === id);
      await fetch(`${BASE_URL}/cities/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ favorite: !city?.favorite }),
        headers: {
          "Content-Type": "application/json",
        },
      });
    } catch {
      dispatch({
        type: "rejected",
        payload: "There was an error toggling favorite...",
      });
    }
  }

  async function bulkImport(input) {
    // input can be an array of cities or an object with a cities property
    const importedCities = Array.isArray(input) ? input : input?.cities || [];
    if (!importedCities.length) return;

    dispatch({ type: "loading" });
    try {
      // Upsert behavior: if id exists on server, PATCH; else POST
      const existing = await fetch(`${BASE_URL}/cities`).then((r) => r.json());
      const existingIds = new Set(existing.map((c) => c.id));

      await Promise.all(
        importedCities.map(async (c) => {
          const payload = { ...c };
          // Normalize date strings to ISO if Date object
          if (payload.date instanceof Date) payload.date = payload.date.toISOString();
          // Default favorite false if missing
          if (typeof payload.favorite === "undefined") payload.favorite = false;

          if (payload.id && existingIds.has(payload.id)) {
            await fetch(`${BASE_URL}/cities/${payload.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
          } else {
            // Remove id if present so json-server can assign a new one
            if (payload.id) delete payload.id;
            await fetch(`${BASE_URL}/cities`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
          }
        })
      );

      // Re-fetch fresh list
      const fresh = await fetch(`${BASE_URL}/cities`).then((r) => r.json());
      dispatch({ type: "cities/imported", payload: fresh });
    } catch {
      dispatch({
        type: "rejected",
        payload: "There was an error importing cities...",
      });
    }
  }

  async function deleteCity(id) {
    dispatch({ type: "loading" });

    try {
      await fetch(`${BASE_URL}/cities/${id}`, {
        method: "DELETE",
      });

      dispatch({ type: "city/deleted", payload: id });
    } catch {
      dispatch({
        type: "rejected",
        payload: "There was an error deleting the city...",
      });
    }
  }

  return (
    <CitiesContext.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        error,
        getCity,
        createCity,
        updateCity,
        deleteCity,
        toggleFavorite,
        bulkImport,
      }}
    >
      {children}
    </CitiesContext.Provider>
  );
}

function useCities() {
  const context = useContext(CitiesContext);
  if (context === undefined)
    throw new Error("CitiesContext was used outside the CitiesProvider");
  return context;
}

export { CitiesProvider, useCities };
