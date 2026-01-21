
import { Switch } from 'antd';
import React, { useState } from 'react';

const fields = [
  'Contacts', 'Campaigns', 'Leads',
  'Tasks', 'Companies', 'Pipelines',
  'Projects', 'Deals', 'Activities'
];

const AddSubscriptions = () => {
  const [formData, setFormData] = useState({
    addonName: '',
    limits: fields.reduce((acc, field) => {
      acc[field.toLowerCase()] = { enabled: false, value: '', unlimited: false };
      return acc;
    }, {})
  });

  const handleToggle = (field) => {
    setFormData(prev => ({
      ...prev,
      limits: {
        ...prev.limits,
        [field]: {
          ...prev.limits[field],
          enabled: !prev.limits[field].enabled
        }
      }
    }));
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      limits: {
        ...prev.limits,
        [field]: {
          ...prev.limits[field],
          value
        }
      }
    }));
  };

  const handleUnlimited = (field) => {
    setFormData(prev => ({
      ...prev,
      limits: {
        ...prev.limits,
        [field]: {
          ...prev.limits[field],
          unlimited: !prev.limits[field].unlimited
        }
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(formData);
    // Submit API call here
  };

  return (
    <div className="p-6 bg-white rounded shadow-md mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Subscription Addons</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label className="block font-medium mb-2 text-gray-700">
            Addon Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border  border-gray-300 rounded px-3 py-2 focus:outline-none"
            value={formData.addonName}
            onChange={(e) => setFormData({ ...formData, addonName: e.target.value })}
            required
          />
        </div>

        <h3 className="text-lg font-semibold mb-4">Addon Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {fields.map(field => {
            const key = field.toLowerCase();
            return (
              <div key={key}>
                <label className="block font-medium text-gray-700 mb-1">
                  {field} <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder="0-100"
                    className="w-full border border-gray-300 outline-none rounded px-2 py-2 text-sm"
                    value={formData.limits[key].value}
                    onChange={(e) => handleInputChange(key, e.target.value)}
                    // disabled={!formData.limits[key].enabled}
                  />
                  <label className="inline-flex items-center cursor-pointer">
                    {/* <input
                      type="checkbox"
                      className="toggle toggle-sm"
                      checked={formData.limits[key].enabled}
                      onChange={() => handleToggle(key)}
                    /> */}
                    <Switch />
                  </label>
                </div>
                <label className="inline-flex items-center mt-1.5 space-x-2 text-sm">
                  <input
                    type="checkbox"
                    className=''
                    checked={formData.limits[key].unlimited}
                    onChange={() => handleUnlimited(key)}
                  />
                  <span className='text-xs'>Unlimited</span>
                </label>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-end space-x-4">
          <button
            type="button"
            className="px-4 py-2 border border-gray-300 cursor-pointer rounded-md bg-gray-100 hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-1 bg-[#0A84FF] text-white cursor-pointer rounded-md font-semibold"
          >
            Create
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddSubscriptions;
