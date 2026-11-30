import Weather from './Weather.jsx';
// styles
import '../App.css';

function Foot() {
    return (
        <footer>
            <br />
            <Weather />
            <br />
            {/* <br /> */}
            Copyright &copy; 2026 Jordan Cheung. All rights reserved.
        </footer>
    )
}

export default Foot