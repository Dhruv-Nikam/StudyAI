import React, { useState, useEffect } from 'react';
import { MdSearch } from 'react-icons/md';
import { useDebounce } from '../hooks/useDebounce';

const SearchBar = ({ onSearch, placeholder = 'Search...' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    onSearch(debouncedSearchTerm);
  }, [debouncedSearchTerm, onSearch]);

  return (
    <div style={styles.searchContainer}>
      <MdSearch size={22} color="var(--text-muted)" style={styles.icon} />
      <input
        type="text"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={styles.input}
      />
    </div>
  );
};

const styles = {
  searchContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    maxWidth: '400px'
  },
  icon: {
    position: 'absolute',
    left: '12px'
  },
  input: {
    width: '100%',
    padding: '0.6rem 1rem 0.6rem 2.5rem',
    borderRadius: 'var(--radius-lg)',
    backgroundColor: 'var(--panel-bg)',
    border: '1px solid var(--panel-border)',
  }
};

export default SearchBar;
