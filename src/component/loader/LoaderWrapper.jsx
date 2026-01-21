import React from "react";

const LoaderWrapper = ({ isLoading, children }) => {
  return (
    <div className="relative py-5 spiner__loader">
      {children}
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-70  w-full flex items-center justify-center">
          <div
            className="w-8 h-8 border-4 border-gray-300 rounded-full animate-spin"
            style={{
              borderTopColor: "#0A84FF",
            }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default LoaderWrapper;