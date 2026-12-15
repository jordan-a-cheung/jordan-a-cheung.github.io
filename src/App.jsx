import { Link, Route, Routes, BrowserRouter as Router } from 'react-router-dom';

// styles
import './App.css'

// import pages
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import Music from './pages/Music.jsx'
import Login from './components/Login.jsx'
import Signup from './components/Signup.jsx'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/music" element={<Music/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/signup" element={<Signup/>}/>
        <Route path="*" element={<NotFound/>}/>
      </Routes>
    </Router>
  )
}

export default App
