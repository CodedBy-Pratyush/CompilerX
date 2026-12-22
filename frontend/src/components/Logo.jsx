import React from "react";
import { FiCode } from "react-icons/fi";

// `color` is text-white on black pages and text-black on the white auth panel.
const Logo = ({ size = "text-2xl", color = "text-white" }) => {
  return (
    <div className={`flex items-center gap-2 font-semibold ${size} ${color}`}>
      <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#3a3b3d] text-[15px]">
        <FiCode />
      </span>
      <span>CompileX</span>
    </div>
  );
};

export default Logo;
