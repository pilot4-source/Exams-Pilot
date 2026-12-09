'use client';

import { useState } from 'react';
import Select from 'react-select';
import countries from 'world-countries';

const allCountries = countries.map((country) => ({
  value: country.cca2, // e.g. 'US'
  label: country.name.common, // e.g. 'United States'
}));

export default function CountrySelect({ onChange }: { onChange?: (country: string) => void }) {
  const [selected, setSelected] = useState<{ value: string; label: string } | null>(null);

  const handleChange = (option: { value: string; label: string } | null) => {
    setSelected(option);
    if (onChange && option) onChange(option.value);
  };

  return (
    <div>
      <label className="text-sm text-gray-600 mb-1 block">Country or region</label>
      <Select
        options={allCountries}
        value={selected}
        onChange={handleChange}
        placeholder="Select country..."
        className="text-sm"
      />
    </div>
  );
}
