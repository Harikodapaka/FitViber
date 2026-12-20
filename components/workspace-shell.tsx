"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
	AppShell,
	Anchor,
	Avatar,
	Burger,
	Group,
	Menu,
	NavLink,
	Text,
	UnstyledButton,
} from "@mantine/core";
import { useState } from "react";
import { signOut } from "next-auth/react";
import {
	IconBarbell,
	IconCalendarStats,
	IconHome,
	IconSettings,
	IconStretching,
	IconChartBar,
	IconLogout,
} from "@tabler/icons-react";

const links = [
	{ href: "/", label: "Home", icon: IconHome },
	{ href: "/templates", label: "Templates", icon: IconStretching },
	{ href: "/exercises", label: "Exercises", icon: IconBarbell },
	{ href: "/history", label: "History", icon: IconCalendarStats },
	{ href: "/progress", label: "Progress & records", icon: IconChartBar },
	{ href: "/settings", label: "Settings", icon: IconSettings },
];

export function WorkspaceShell({
	children,
	userName,
	userEmail,
	userImage,
}: {
	children: React.ReactNode;
	userName: string;
	userEmail?: string;
	userImage?: string | null;
}) {
	const pathname = usePathname();
	const [opened, setOpened] = useState(false);
	const initials = userName
		.trim()
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0].toUpperCase())
		.join("");
	return (
		<AppShell
			header={{ height: "calc(68px + env(safe-area-inset-top))" }}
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
						<Anchor component={Link} href="/" className="brand">
							<IconBarbell size={25} stroke={2.2} /> FitViber
						</Anchor>
					</Group>
					<Menu position="bottom-end" withArrow>
						<Menu.Target>
							<UnstyledButton
								className="header-avatar-button"
								aria-label={"Open account menu for " + userName}
							>
								<Avatar src={userImage} alt={userName} color="indigo" radius="xl">
									{initials || "U"}
								</Avatar>
							</UnstyledButton>
						</Menu.Target>
						<Menu.Dropdown>
							<Menu.Label>
								<Text size="sm" fw={600}>
									{userName}
								</Text>
								{userEmail && (
									<Text size="xs" c="dimmed">
										{userEmail}
									</Text>
								)}
							</Menu.Label>
							<Menu.Divider />
							<Menu.Item
								color="red"
								leftSection={<IconLogout size={16} />}
								onClick={() => signOut({ redirectTo: "/auth/login" })}
							>
								Sign out
							</Menu.Item>
						</Menu.Dropdown>
					</Menu>
				</Group>
			</AppShell.Header>
			<AppShell.Navbar p="md" className="app-navbar">
				<Text size="xs" fw={700} c="dimmed" tt="uppercase" px="sm" mb="sm" className="nav-caption">
					Your training
				</Text>
				{links.map(({ href, label, icon: Icon }) => (
					<NavLink
						key={href}
						component={Link}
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
