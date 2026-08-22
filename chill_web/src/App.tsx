import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FilmProvider } from './context/FilmContext';
import { Layout } from './components/Layout';
import { HomeScreen } from './screens/HomeScreen';
import { DetailScreen } from './screens/DetailScreen';

export function App() {
  return (
    <AuthProvider>
      <FilmProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomeScreen />} />
            <Route path="series/:id" element={<DetailScreen />} />
            <Route path="movie/:id" element={<DetailScreen />} />
          </Route>        </Routes>
      </FilmProvider>
    </AuthProvider>
  );
}

export default App;
