import React from "react";
import type { Metadata, Viewport } from "next";
import "@mantine/core/styles.css";
import { Providers } from "@/components/providers";
import "./globals.css";

const APP_NAME = "FitViber";
const APP_DEFAULT_TITLE = "FitViber";
const APP_TITLE_TEMPLATE = "%s - FitViber";
const APP_DESCRIPTION = "A fresh start for FitViber.";

export const metadata: Metadata = {
	applicationName: APP_NAME,
	title: {
		default: APP_DEFAULT_TITLE,
		template: APP_TITLE_TEMPLATE,
	},
	description: APP_DESCRIPTION,
	manifest: "/manifest.json",
	appleWebApp: {
		capable: true,
		statusBarStyle: "black-translucent",
		title: APP_DEFAULT_TITLE,
		startupImage: ["/icons/icon-ios-app.png"],
	},
	icons: { apple: "/icons/icon-ios-app.png" },
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	viewportFit: "cover",
	themeColor: "#FFFFFF",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
