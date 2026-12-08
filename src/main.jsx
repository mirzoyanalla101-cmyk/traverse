import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/map.css';
import './styles/planner.css';
import './styles/print.css';

document.documentElement.classList.add('js');
// The prerendered HTML is replaced, not hydrated: the server copy exists
// for crawlers, link previews and readers without JavaScript.
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
