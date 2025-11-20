import PropTypes from "prop-types";
import styles from "./Button.module.css";

function Button({ children, onclick, type }) {
  return (
    <button onClick={onclick} className={`${styles.btn} ${styles[type]}`}>
      {children}
    </button>
  );
}

Button.propTypes = {
  children: PropTypes.any,
  onclick: PropTypes.func,
  type: PropTypes.string,
};

export default Button;
