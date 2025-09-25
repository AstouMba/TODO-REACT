import React from "react";

const InputField = ({
  type = "text",
  placeholder,
  value,
  onChange,
  onKeyPress,
  error,
  disabled,
}) => {
  return (
    <div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyPress={onKeyPress}
        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
          error
            ? "border-red-400 focus:ring-red-500"
            : "border-gray-300 focus:ring-pink-500"
        }`}
        disabled={disabled}
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default InputField;
