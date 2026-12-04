import React from 'react';
import SearchBox from './components/SearchBox';

export default function GlobalSearchBar({ className = '' }) {
  return (
    <div className={`w-full max-w-xs md:max-w-sm ${className}`}>
      <SearchBox
        placeholder="Search everything... (Ctrl+K)"
        size="sm"
        autoNavigate={true}
      />
    </div>
  );
}