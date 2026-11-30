import AppNavigation from "./src/navigation";
import { Provider } from "react-redux";
import store from "./src/redux/store";
import { ThemeProvider } from "./src/context/ThemeContext";

export default function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <AppNavigation />
      </ThemeProvider>
    </Provider>
  );
}
