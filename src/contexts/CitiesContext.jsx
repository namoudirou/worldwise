import PropTypes from "prop-types";
import { createContext, useCallback, useContext, useEffect, useReducer } from "react";

const CitiesContext = createContext();
const BASE_URL = "http://localhost:9000";
const initialState = {
  cities: [],
  isLoading: false,
  currentCity: null,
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

    case "cities/created":
      return {
        ...state,
        isLoading: false,
        cities: [...state.cities, action.payload],
        currentCity: action.payload,
      };

    case "cities/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity: null,
      };
    case "rejected":
      return { ...state, isLoading: false, error: action.payload };
    default:
      throw new Error("Unknown action type");
  }
}

function CitiesProvider({ children }) {
  const [{ cities, isLoading, currentCity, error }, dispach] = useReducer(
    reducer,
    initialState
  );

  useEffect(function () {
    async function fetchCities() {
      try {
        dispach({ type: "loading" });
        let res = await fetch(`${BASE_URL}/cities`);
        let data = await res.json();
        dispach({ type: "cities/loaded", payload: data });
      } catch (err) {
        dispach({ type: "rejected", payload: err.message });
      }
    }
    fetchCities();
  }, []);

  const getCity = useCallback(async (id)=> {
    if (Number(id) === currentCity) return;
    try {
      dispach({ type: "loading" });
      let res = await fetch(`${BASE_URL}/cities/${id}`);
      let data = await res.json();
      dispach({ type: "city/loaded", payload: data });
    } catch (err) {
      dispach({ type: "rejected", payload: err.message });
    }
  },[currentCity]);

  async function createCity(newCity) {
    try {
      dispach({ type: "loading" });
      let res = await fetch(`${BASE_URL}/cities`, {
        method: "POST",
        body: JSON.stringify(newCity),
        headers: { "Content-Type": "application/json" },
      });
      let data = await res.json();
      dispach({ type: "cities/created", payload: data });
    } catch (err) {
      dispach({ type: "rejected", payload: err.message });
    }
  }

  async function deleteCity(id) {
    try {
      dispach({ type: "loading" });
      await fetch(`${BASE_URL}/cities/${id}`, {
        method: "DELETE",
      });
      dispach({ type: "cities/deleted", payload: id });
    } catch (err) {
      dispach({ type: "rejected", payload: err.message });
    }
  }
  
  return (
    <CitiesContext.Provider
      value={{
        cities,
        isLoading,
        getCity,
        error,
        currentCity,
        createCity,
        deleteCity,
      }}
    >
      {children}
    </CitiesContext.Provider>
  );
}

function useCities() {
  const context = useContext(CitiesContext);
  if (context === undefined)
    throw new Error("CitiesContext was not used outside the CitiesProvider");

  return context;
}

CitiesProvider.propTypes = {
  children: PropTypes.element,
};

export { CitiesProvider, useCities };
