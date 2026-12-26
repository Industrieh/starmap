import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import { App } from './app'
import { findPage } from './lib/pages'
import { loadPage } from './site/load-page'

import './style.css'

const place = document.querySelector('#app')
if (!place) throw new Error('index.html has no #app')

const page = findPage(location.pathname)
const app = (
  <StrictMode>
    <App path={page.path}>{await loadPage(page)}</App>
  </StrictMode>
)

// A built page already holds its HTML: React only takes it over. While developing
// there is none, and everything is drawn here.
if (place.firstElementChild) hydrateRoot(place, app)
else {
  document.title = page.title
  createRoot(place).render(app)
}
