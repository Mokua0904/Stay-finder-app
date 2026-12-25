import React, { useState } from "react";
import "./Search.css";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { DateRangePicker } from "react-date-range";
import PeopleIcon from "@mui/icons-material/People";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";

function Search() {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [guests, setGuests] = useState(2);

  const selectionRange = {
    startDate,
    endDate,
    key: "selection",
  };

  function handleSelect(ranges) {
    setStartDate(ranges.selection.startDate);
    setEndDate(ranges.selection.endDate);
  }

  function handleSearch() {
    const params = new URLSearchParams({
      start: format(startDate, "yyyy-MM-dd"),
      end: format(endDate, "yyyy-MM-dd"),
      guests: String(guests),
    });
    navigate(`/search?${params.toString()}`);
  }

  return (
    <div className="search">
      <DateRangePicker ranges={[selectionRange]} onChange={handleSelect} />
      <h2 className="search__guestsLabel">
        Number of guests <PeopleIcon />
      </h2>
      <input
        className="search__input"
        min={1}
        value={guests}
        onChange={(e) => setGuests(Number(e.target.value) || 1)}
        type="number"
      />
      <button
        type="button"
        className="btn btn--primary search__submit"
        onClick={handleSearch}
      >
        Search Kenya BNBs
      </button>
    </div>
  );
}

export default Search;