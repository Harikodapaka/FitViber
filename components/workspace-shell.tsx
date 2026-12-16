"use client";

import { usePathname } from "next/navigation";
import { AppShell, Anchor, Burger, Group, NavLink, Text } from "@mantine/core";
import { useState } from "react";
import {
	IconBarbell,
	IconCalendarStats,
	IconHome,
	IconSettings,
	IconStretching,
} from "@tabler/icons-react";

const links = [
	{ href: "/", label: "Home", icon: IconHome },
	{ href: "/templates", label: "Templates", icon: IconStretching },
	{ href: "/exercises", label: "Exercises", icon: IconBarbell },
	{ href: "/history", label: "History", icon: IconCalendarStats },
	{ href: "/settings", label: "Settings", icon: IconSettings },
];

export function WorkspaceShell({
	children,
	userName,
}: {
	children: React.ReactNode;
	userName: string;
}) {
	const pathname = usePathname();
	const [opened, setOpened] = useState(false);
	return (
		<AppShell
			header={{ height: 68 }}
			navbar={{ width: 244, breakpoint: "sm", collapsed: { mobile: !opened } }}
			padding="lg"
		>
			<AppShell.Header className="app-header">
				<Group h="100%" px="lg" justify="space-between">
					<Group gap="sm">
						<Burger
							opened={opened}
							onClick={() => setOpened((value) => !value)}
							hiddenFrom="sm"
							size="sm"
							aria-label="Toggle navigation"
						/>
						<Anchor component="a" href="/" className="brand">
							<IconBarbell size={25} stroke={2.2} /> FitViber
						</Anchor>
					</Group>
					<Text size="sm" c="dimmed" className="header-user">
						{userName}
					</Text>
				</Group>
			</AppShell.Header>
			<AppShell.Navbar p="md" className="app-navbar">
				<Text size="xs" fw={700} c="dimmed" tt="uppercase" px="sm" mb="sm" className="nav-caption">
					Your training
				</Text>
				{links.map(({ href, label, icon: Icon }) => (
					<NavLink
						key={href}
						component="a"
						href={href}
						label={label}
						leftSection={<Icon size={19} stroke={1.8} />}
						active={href === "/" ? pathname === href : pathname.startsWith(href)}
						onClick={() => setOpened(false)}
					/>
				))}
			</AppShell.Navbar>
			<AppShell.Main>
				<div className="page-container">{children}</div>
			</AppShell.Main>
		</AppShell>
	);
}
