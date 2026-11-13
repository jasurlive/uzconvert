import { BrowserRouter, Route, Routes } from 'react-router'
import '../css/reset.css'
import '../css/theme.css'
import '../css/page.css'
import Layout from '../components/Layout'
import Converter from '../pages/Converter'
import Dictionary from '../pages/Dictionary'
import Settings from '../pages/Settings'
import Info from '../pages/Info'
import NotFound from '../pages/NotFound'

// add a page: create it in pages, add a <Route> here and an item in Menu.tsx
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Converter />} />
          <Route path="dictionary" element={<Dictionary />} />
          <Route path="settings" element={<Settings />} />
          <Route path="info" element={<Info />} />
          <Route path="help" element={<Info />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
