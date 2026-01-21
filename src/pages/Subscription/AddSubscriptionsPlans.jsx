import React, { useState } from "react";
import Select from "react-dropdown-select";
import { MdCancel } from "react-icons/md";


const currencyOptions = [
  { label: "USD ($)", value: "$" },
  { label: "EUR (€)", value: "€" },
  { label: "GBP (£)", value: "£" },
  { label: "INR (₹)", value: "₹" },
  { label: "JPY (¥)", value: "¥" },
  { label: "AUD (A$)", value: "A$" },
  { label: "CAD (C$)", value: "C$" },
  { label: "CHF (Fr)", value: "Fr" },
  { label: "CNY (¥)", value: "¥" },
  { label: "KRW (₩)", value: "₩" },
  { label: "SGD (S$)", value: "S$" },
  { label: "ZAR (R)", value: "R" },
];

const AddSubscriptionsPlans = () => {
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const [customFields, setCustomFields] = useState([]);
  const [addingField, setAddingField] = useState(false);
  const [featureTitles, setFeatureTitles] = useState({});

  const [newFieldName, setNewFieldName] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    price: "",
    features: {},
    unlimited: {},
  });

  const handleChange = (field, value, isFeature = true) => {
    if (isFeature) {
      setFormData((prev) => ({
        ...prev,
        features: {
          ...prev.features,
          [field]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        unlimited: {
          ...prev.unlimited,
          [field]: value,
        },
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Submitted:", formData);
    console.log(featureTitles)
    alert("Submitted! Check console.");
  };

  return (
    <div className="p-6 text-sm flex justify-center">
      <div className="w-full max-w-3xl bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-6">Add Features Details</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium">Plan Name *</label>
              <input
                type="text"
                className="w-full border border-[#afadad] outline-none rounded px-3 py-2"
                value={formData.name}
                maxLength={15}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
              {formData.name.length === 15 && (
                <p className="text-xs text-red-500 mt-1">Max 15 characters allowed</p>
              )}
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium">
                Plan Price * <span className="text-xs text-[#0A84FF]">(Set 0 for free)</span>
              </label>
              <div className="flex gap-2 items-center">
                <div className="w-1/3">
                  <Select
                    options={currencyOptions}
                    values={[currencyOptions.find(opt => opt.value === currencySymbol)]}
                    onChange={(selected) =>
                      setCurrencySymbol(selected[0]?.value || "$")
                    }
                    className="text-sm border border-[#afadad]"
                    style={{ border: '1px solid #afadad' }}
                    classNamePrefix="react-select"
                  />
                </div>
                <input
                  type="number"
                  placeholder="Type Value"
                  className="flex-1 border border-[#afadad] outline-none rounded px-3 py-2"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium">Plan Type *</label>
              <select
                className="w-full border outline-none border-[#afadad] rounded px-3 py-2"
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                required
              >
                <option value="">Choose</option>
                <option value="Monthly">Monthly</option>
                <option value="Annually">Annually</option>
              </select>
            </div>
          </div>


          <h3 className="text-md text-[18px] font-semibold pt-4 flex items-center justify-between">
  Plan Settings
  <button
    type="button"
    onClick={() => {
      const newKey = `feature_${customFields.length + 1}`;
      setCustomFields([...customFields, newKey]);
      setFormData((prev) => ({
        ...prev,
        features: { ...prev.features, [newKey]: "" },
        unlimited: { ...prev.unlimited, [newKey]: false },
      }));
    }}
    className="text-sm bg-[#0A84FF] text-white px-3 py-1.5 rounded"
  >
    Add Features
  </button>
</h3>

<div className="grid grid-cols-2 gap-4">
  {/* {customFields.map((key, index) => (
    <div key={key}>
      <label className="block mb-1 font-medium">
        Feature {index + 1}
      </label>
      <div className="flex gap-2 items-center">
        <input
          type="text"
          className="flex-1 border border-[#afadad] outline-none rounded px-3 py-2"
          disabled={formData.unlimited[key]}
          placeholder="Enter value"
          value={formData.features[key] || ""}
          onChange={(e) => handleChange(key, e.target.value, true)}
        />
        <label className="flex text-xs items-center gap-1">
          <input
            type="checkbox"
            checked={formData.unlimited[key] || false}
            onChange={(e) => handleChange(key, e.target.checked, false)}
          />
          Unlimited
        </label>
        <button
          type="button"
          onClick={() => {
            const updatedFields = customFields.filter((f) => f !== key);
            setCustomFields(updatedFields);

            const { [key]: _, ...restFeatures } = formData.features;
            const { [key]: __, ...restUnlimited } = formData.unlimited;

            setFormData((prev) => ({
              ...prev,
              features: restFeatures,
              unlimited: restUnlimited,
            }));
          }}
          className="text-red-500 text-xl"
          title="Remove"
        >
          <MdCancel />
        </button>
      </div>
    </div>
  ))} */}

  {customFields.map((key, index) => (
  <div key={key}>
    {/* <label className="block mb-1 font-medium">
      Feature {index + 1}
    </label> */}
    <div className="mb-2">
      <input
           type="text"
           placeholder="Enter feature title"
           className="w-full border-b border-gray-400 focus:outline-none focus:border-blue-600 px-1 py-1 text-sm placeholder-gray-500"
           value={featureTitles[key] || ""}
           onChange={(e) =>
            setFeatureTitles((prev) => ({ ...prev, [key]: e.target.value }))
           }
      />
    </div>
    
    <div className="flex gap-2 items-center">
      <input
        type="text"
        className="flex-1 border border-[#afadad] outline-none rounded px-3 py-2"
        disabled={formData.unlimited[key]}
        placeholder="Enter value"
        value={formData.features[key] || ""}
        onChange={(e) => handleChange(key, e.target.value, true)}
      />
      <label className="flex text-xs items-center gap-1">
        <input
          type="checkbox"
          checked={formData.unlimited[key] || false}
          onChange={(e) => handleChange(key, e.target.checked, false)}
        />
        Unlimited
      </label>
      <button
        type="button"
        onClick={() => {
          const updatedFields = customFields.filter((f) => f !== key);
          setCustomFields(updatedFields);

          const { [key]: _, ...restFeatures } = formData.features;
          const { [key]: __, ...restUnlimited } = formData.unlimited;
          const { [key]: ___, ...restTitles } = featureTitles;

          setFormData((prev) => ({
            ...prev,
            features: restFeatures,
            unlimited: restUnlimited,
          }));
          setFeatureTitles(restTitles);
        }}
        className="text-red-500 text-xl"
        title="Remove"
      >
        <MdCancel />
      </button>
    </div>
  </div>
))}

</div>



          <div className="flex justify-end mt-10 gap-2">
            <button
              type="button"
              className="px-4 text-sm font-semibold cursor-pointer border-gray-400 bg-gray-100 py-1.5 border rounded"
              onClick={() => alert("Cancelled")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.4 text-sm font-semibold cursor-pointer bg-[#0A84FF] text-white rounded"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSubscriptionsPlans;
