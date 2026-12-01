import { useEffect, useState } from "react";
import { getMe } from "../services/api";

function Navbar() {
  const [name, setName] = useState("");

  useEffect(() => {
    getMe()
      .then((response) => setName(response.data.user.name))
      .catch(() => setName(""));
  }, []);

  return <header className="navbar">{name && <span>Hello, {name}</span>}</header>;
}

export default Navbar;
