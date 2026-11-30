import '@testing-library/jest-dom/vitest'

// jsdom non implementa scrollTo: il Layout lo usa a ogni cambio di rotta.
window.scrollTo = () => {}
