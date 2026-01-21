import React, { useEffect, useState } from 'react';
import PayoutIP from './PayoutIP';
import BlockListIP from './BlockListIP';
import JioCollectionIp from './JioCollectionIP';
import Select from 'react-dropdown-select';

const options = [
  { label: 'Payout IP', value: '1' },
  { label: 'Blacklist IP', value: '2' },
  { label: 'Jio Collection IP', value: '3' },
];

const IpSecurity = () => {
  // Load from sessionStorage or default to first option
  const [selectedOption, setSelectedOption] = useState(() => {
    const stored = sessionStorage.getItem('ipFilter');
    const matched = options.find(opt => opt.value === stored);
    return matched ? [matched] : [options[0]];
  });

  useEffect(() => {
    if (selectedOption && selectedOption[0]) {
      sessionStorage.setItem('ipFilter', selectedOption[0].value);
    }
  }, [selectedOption]);

  const renderComponent = () => {
    const selectedValue = selectedOption[0]?.value;
    switch (selectedValue) {
      case '1':
        return <PayoutIP />;
      case '2':
        return <BlockListIP />;
      case '3':
        return <JioCollectionIp />;
      default:
        return null;
    }
  };

  return (
    <div className="">
      <div className="w-52">
        <Select
          options={options}
          values={selectedOption}
          onChange={(value) => setSelectedOption(value)}
          className="w-52"
        />
      </div>

      <div className="mt-6">
        {renderComponent()}
      </div>
    </div>
  );
};

export default IpSecurity;
