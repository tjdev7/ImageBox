import React from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import SearchBar from './components/SearchBar';
import './App.css';

function App() {
    return (
        <div className="App">
            <header className="App-header">
                <h1 className="appTitle">ImageBox</h1>
                <p className="AppSubtitle">Search and browse high-quality images</p>
            </header>
                  <ErrorBoundary>
                <SearchBar />
            </ErrorBoundary>
        </div>
    )
}

export default App
