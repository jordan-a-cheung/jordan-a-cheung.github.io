import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

import Nav from './Nav.jsx'
import Foot from './Foot.jsx'

// styles
import '../App.css'

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(null);

  function loginUser(e) {
    e.preventDefault();
    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        // Signed in
        navigate("/music");
      })
      .catch((error) => {
        console.error(error.code, error.message);
        setErrorMessage(error.message);
      });
  }

  return (
    <div>
      <Nav />
      <div className="userDialog">
        <h1>Log in</h1>
          <p>New user? Sign up <Link to="/signup">{"here"}</Link>.</p>
        <form>
          <label htmlFor="email">Email: </label>
          <br />
          <input value={email} type="email" id="email" name="email"
            onChange={(e) => setEmail(e.target.value)} />
          <br />
          <label htmlFor="password">Password: </label>
          <br />
          <input value={password} type="password" id="password" name="password"
            onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" onClick={loginUser}>Log in</button>
        </form>
        {errorMessage && <p className="error">{errorMessage}</p>}
      </div>
      <Foot />
    </div>
  );
}

export default Login;
