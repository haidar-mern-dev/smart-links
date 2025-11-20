import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
	/* Reset and sensible defaults */
	*, *::before, *::after { box-sizing: border-box; }
	html, body, #__next { height: 100%; }
	body {
		margin: 0;
		padding: 0;
		font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
		background: #f6f8fa;
		color: #111827;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}
	a { color: inherit; text-decoration: none; }
	img { max-width: 100%; display: block; }
`;

export default GlobalStyles;
