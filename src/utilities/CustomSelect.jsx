import React, { useState, useEffect, useRef } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

const CustomSelect = ({
  options,
  onChange,
  loading,
  searchTerm,
  onSearch,
  multiple = false,
  value,
  search = true,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [internalSearchTerm, setInternalSearchTerm] = useState(
    searchTerm || ""
  );
  const dropdownRef = useRef(null);

  const [selectedValues, setSelectedValues] = useState(multiple ? [] : null);
  useEffect(() => {
    if (multiple && Array.isArray(value)) {
      setSelectedValues(value);
    } else {
      setSelectedValues(value);
    }
  }, [value, multiple]);

  const handleToggle = () => setIsOpen(!isOpen);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    if (onSearch) {
      onSearch(value);
    } else {
      setInternalSearchTerm(value);
    }
    if (!disabled) setIsOpen(!isOpen);
  };


  const handleOptionClick = (value) => {
    if (multiple) {
      setSelectedValues((prev) =>
        prev?.includes(value)
          ? prev.filter((v) => v !== value)
          : [...prev, value]
      );
      onChange(
        selectedValues?.includes(value)
          ? selectedValues.filter((v) => v !== value)
          : [...selectedValues, value]
      );
    } else {
      setSelectedValues(value);
      onChange(value);
      setIsOpen(false);
    }
  };

  const handleChipRemove = (value) => {
    const updatedValues = selectedValues?.filter((v) => v !== value);
    setSelectedValues(updatedValues);
    onChange(updatedValues);
  };

  const handleSelectAll = () => {
    const selectableOptions = options.map((option) => option.value);
    setSelectedValues(selectableOptions);
    onChange(selectableOptions);
  };

  const handleDeselectAll = () => {
    setSelectedValues([]);
    onChange([]);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const filteredOptions = options?.filter((option) =>
    option.label.toLowerCase()?.includes(internalSearchTerm.toLowerCase())
  );

  return (
    <div>
      {multiple && (
        <div className="p-2 flex border-b">
          <button
            className="inline-block font-medium text-center align-middle cursor-pointer user-select-none bg-blue-500 border border-blue-500 text-black px-2 py-1 text-xs leading-tight rounded-md transition duration-150 ease-in-out hover:bg-blue-600 hover:border-blue-600 focus:outline-none focus:ring focus:ring-blue-300 mr-4"
            onClick={handleSelectAll}
            type="button"
          >
            Select All
          </button>
          <button
            type="button"
            className="inline-block font-medium text-center align-middle cursor-pointer user-select-none bg-blue-500 border border-blue-500 text-black px-2 py-1 text-xs leading-tight rounded-md transition duration-150 ease-in-out hover:bg-blue-600 hover:border-blue-600 focus:outline-none focus:ring focus:ring-blue-300"
            onClick={handleDeselectAll}
          >
            Deselect All
          </button>
        </div>
      )}
      <div className="relative w-full" ref={dropdownRef}>
        <div
          className="border p-2 rounded-md flex justify-between items-center cursor-pointer"
          onClick={handleToggle}
        >
          <span className={`text-xs font-normal`}>
            {multiple ? (
              selectedValues?.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-2">
                  {selectedValues.map((value) => {
                    const option = options.find((o) => o.value === value);
                    return (
                      <div
                        key={value}
                        className="flex items-center px-3 py-1 bg-gray-100 text-gray-950 rounded-full text-xs"
                      >
                        {option?.label}
                        <IoClose
                          className="ml-2 cursor-pointer"
                          onClick={(e) => {
                            e?.stopPropagation();
                            handleChipRemove(value);
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                "Select..."
              )
            ) : selectedValues ? (
              options.find((option) => option.value === selectedValues)?.label
            ) : (
              "Select..."
            )}
          </span>
          {isOpen ? <FaChevronUp /> : <FaChevronDown />}
        </div>

        {isOpen && (
          <div
            className="absolute z-10 w-full bg-white shadow-lg rounded-md mt-1 border"
            style={{ maxHeight: "300px", overflowY: "auto" }}
          >
            {search && (
              <input
                type="text"
                placeholder="Search..."
                className="w-full p-2 border-b text-xs font-normal"
                value={internalSearchTerm}
                onChange={handleSearchChange}
              />
            )}
            {loading && (
              <div className="p-2 text-[#000] text-xs font-normal">
                Loading...
              </div>
            )}
            <div>
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <div
                    key={option.value}
                    className={`p-2 cursor-pointer text-xs font-normal ${
                      selectedValues?.includes(option.value)
                        ? "bg-blue-100"
                        : "hover:bg-gray-100"
                    }`}
                    onClick={() => handleOptionClick(option.value)}
                  >
                    {option.label}
                  </div>
                ))
              ) : (
                <div className="p-2 text-[#000] text-xs font-normal">
                  No options found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomSelect;
