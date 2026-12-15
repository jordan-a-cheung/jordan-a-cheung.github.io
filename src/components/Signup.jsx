import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

import Nav from './Nav.jsx'
import Foot from './Foot.jsx'

// styles
import '../App.css'

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(null);

  function signUpUser(e) {
    e.preventDefault();
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        // Signed up
        navigate("/login");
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
        <h1>Sign up</h1>
        <form>
          <label htmlFor="email">Email: </label>
          <br />
          <input value={email} type="email" id="email" name="email"
            onChange={(e) => setEmail(e.target.value)} />
          <br />
          <label htmlFor="password">Password (6+ characters): </label>
          <br />
          <input value={password} type="password" id="password" name="password"
            onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" onClick={signUpUser}>Sign up</button>
        </form>
        {errorMessage && <p className="error">{errorMessage}</p>}
      </div>
      <Foot />
    </div>
  );
}

export default Signup;
