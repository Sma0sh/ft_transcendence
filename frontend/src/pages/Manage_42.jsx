import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

function Callback({ setIsAuthenticated, setUser }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const code = params.get("code");

    if (code) {
      fetch("http://localhost:8000/api/auth/42/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.token) {
            localStorage.setItem("user", JSON.stringify(data.user));
            setUser(data.user);
            setIsAuthenticated(true);
            navigate("/home");
          }
        })
        .catch(() => console.log("42 login failed"));
    }
  }, []);

  return <div>Logging in with 42...</div>;
}

export default Manage_42;