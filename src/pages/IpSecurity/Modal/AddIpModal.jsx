import React, { useEffect, useState } from "react";
import { AiOutlineClose } from "react-icons/ai";

const AddIpModal = ({ isOpen, onClose, onAddIp }) => {
  const [ipAddress, setIpAddress] = useState("");
  const [description, setDescription] = useState("");
  const [showContent, setShowContent] = useState(isOpen);
  const [error, setError] = useState("");

  const ipRegex =
    /^(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$/;

  const handleAddIp = () => {
    if (ipRegex.test(ipAddress)) {
      onAddIp(ipAddress);
      setIpAddress("");
      setError("");
      closeWithAnimation();
    } else {
      setError("The IP address must be a valid IPv4 address.");
    }
  };

  const handleIpAddressChange = (e) => {
    const { value } = e.target;
    setIpAddress(value);
    if (ipRegex.test(value)) {
      setError("");
    } else {
      setError("The IP address must be a valid IPv4 address.");
    }
  };

  const closeWithAnimation = () => {
    setShowContent(false);
    setTimeout(() => onClose(), 300); 
  };

  useEffect(() => {
    if (isOpen) {
      setShowContent(true);
    }
  }, [isOpen]);

  return isOpen ? (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gray-500/75 transition-opacity duration-300 ${
        showContent ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className={`bg-white rounded-sm shadow-lg w-[32rem] transform transition-all duration-300 ${
          showContent
            ? "translate-y-0 opacity-100"
            : "-translate-y-10 opacity-0"
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between p-4 border-b border-gray-300 rounded-t">
          <h3 className="text-lg font-normal">Add IP</h3>
          <button
            onClick={closeWithAnimation}
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            <AiOutlineClose size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4">
          <label
            htmlFor="ip-address"
            className="block text-sm font-medium text-gray-700"
          >
            IP Address
          </label>
          <input
            type="text"
            id="ip-address"
            value={ipAddress}
            onChange={handleIpAddressChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-[#392675] focus:border-[#392675] sm:text-sm"
          />
          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          <div className="flex justify-start pt-4 border-sm">
            <button
              onClick={handleAddIp}
              className="text-sm bg-[#392675] text-white px-4 py-2 rounded-lg hover:bg-[#392675] focus:outline-none"
            >
              Add IP
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;
};

export default AddIpModal;
