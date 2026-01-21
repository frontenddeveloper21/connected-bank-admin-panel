import React, { useEffect, useState } from 'react';
import Assigned from './Assigned';
import UnAssigned from './Unassigned';
import Activated from './Activated';
import Submitted from './Submitted';
import Pending from './Pending';
import Rejected from './Rejected';
import Select from 'react-dropdown-select';

const options = [
  { value: 'option1', label: 'Assigned' },
  { value: 'option2', label: 'Unassigned' },
  { value: 'option3', label: 'Activated' },
  { value: 'option4', label: 'Submitted' },
  { value: 'option5', label: 'Pending' },
  { value: 'option6', label: 'Rejected' }
];

const Merchant = () => {
  // Initialize from sessionStorage
  const [selectedOption, setSelectedOption] = useState(() => {
    const stored = sessionStorage.getItem('merchantOption');
    const matched = options.find(opt => opt.value === stored);
    return matched ? [matched] : [options[0]];
  });

  // Store selected option in sessionStorage
  useEffect(() => {
    if (selectedOption && selectedOption[0]) {
      sessionStorage.setItem('merchantOption', selectedOption[0].value);
    }
  }, [selectedOption]);

  const renderComponent = () => {
    const selectedValue = selectedOption[0]?.value;
    switch (selectedValue) {
      case 'option1': return <Assigned />;
      case 'option2': return <UnAssigned />;
      case 'option3': return <Activated />;
      case 'option4': return <Submitted />;
      case 'option5': return <Pending />;
      case 'option6': return <Rejected />;
      default: return null;
    }
  };

  return (
    <div className="">
      <div className='w-52'>
        {/* <label className="block mb-2 font-semibold">Select Option</label> */}
      <Select
        options={options}
        values={selectedOption}
        onChange={(value) => setSelectedOption(value)}
        className='w-52'
      />
      </div>
      <div className="mt-6">
        {renderComponent()}
      </div>
    </div>
  );
};

export default Merchant;
