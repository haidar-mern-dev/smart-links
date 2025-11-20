"use client";

import StyledComponentsRegistry from "./registery";
import { Provider } from "react-redux";
import { store } from "../redux/store";
import GlobalStyles from "../styles/GlobalStyles";
import { Toaster } from "react-hot-toast";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>
          <Provider store={store}>
            <GlobalStyles />
            <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
            {children}
          </Provider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
