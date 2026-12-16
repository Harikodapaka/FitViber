"use client";

import { MantineProvider, createTheme } from "@mantine/core";

const theme = createTheme({
	primaryColor: "indigo",
	defaultRadius: "md",
	fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
});

export function Providers({ children }: { children: React.ReactNode }) {
	return <MantineProvider theme={theme}>{children}</MantineProvider>;
}
