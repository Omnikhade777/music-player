const Button = ({ onClick, label, className }:any) => {
  return (
    <button
      onClick={onClick}
      className={className}
    >
      {label}
    </button>
  );
};

export default Button;
