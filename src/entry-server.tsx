import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { Routes } from 'react-router-dom'
import { StaticRouter } from 'react-router-dom/server'
import { siteRoutes } from './site/routes'

export { FAQ, PACKAGES, PRERENDER_PATHS, SEO, SITE } from './site/data/config'

export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <Routes>{siteRoutes}</Routes>
      </StaticRouter>
    </StrictMode>,
  )
}
