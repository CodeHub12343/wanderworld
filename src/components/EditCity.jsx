import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import { useCities } from "../contexts/CitiesContext";
import Spinner from "./Spinner";
import Message from "./Message";
import Button from "./Button";
import BackButton from "./BackButton";

function EditCity() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getCity, currentCity, isLoading, updateCity } = useCities();

  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState("");
  const [initialized, setInitialized] = useState(false);

  useEffect(
    function () {
      getCity(id);
    },
    [id, getCity]
  );

  useEffect(
    function () {
      if (!currentCity?.id || initialized) return;
      const parsedDate = currentCity.date ? new Date(currentCity.date) : new Date();
      setDate(parsedDate);
      setNotes(currentCity.notes || "");
      setInitialized(true);
    },
    [currentCity, initialized]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    await updateCity(currentCity.id, { date, notes });
    navigate(`/app/cities/${currentCity.id}`);
  }

  if (isLoading && !initialized) return <Spinner />;
  if (!currentCity?.id) return <Message message="City not found" />;

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
      <h3>Edit {currentCity.cityName}</h3>
      <label>
        Date
        <div>
          <DatePicker
            selected={date}
            onChange={(d) => setDate(d)}
            dateFormat="dd/MM/yyyy"
          />
        </div>
      </label>
      <label>
        Notes
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          style={{ width: "100%" }}
        />
      </label>
      <div style={{ display: "flex", gap: "0.8rem" }}>
        <Button type="primary">Save</Button>
        <BackButton />
      </div>
    </form>
  );
}

export default EditCity;

