"use client";

import { Card, Group, Stack, Text, Title } from "@mantine/core";
import { useMemo } from "react";

type Point = { date: string; volume: number };

export function ProgressCharts({ points, units }: { points: Point[]; units: string }) {
	const chart = useMemo(() => {
		const width = 720;
		const height = 240;
		const pad = { top: 18, right: 18, bottom: 34, left: 50 };
		const values = points.map((point) => point.volume);
		const max = Math.max(...values, 1);
		const innerWidth = width - pad.left - pad.right;
		const innerHeight = height - pad.top - pad.bottom;
		const coords = points.map((point, index) => ({
			x:
				pad.left +
				(points.length < 2 ? innerWidth / 2 : (index / (points.length - 1)) * innerWidth),
			y: pad.top + innerHeight - (point.volume / max) * innerHeight,
		}));
		return { width, height, pad, max, coords, points };
	}, [points]);
	const dateLabel = (value: string) =>
		new Intl.DateTimeFormat("en-US", {
			month: "short",
			day: "numeric",
			timeZone: "UTC",
		}).format(new Date(value));
	return (
		<Card withBorder radius="xl" p="lg">
			<Stack gap="xs">
				<Group justify="space-between" align="flex-start">
					<div>
						<Title order={3}>Training volume</Title>
						<Text size="sm" c="dimmed">
							Weighted reps across your last {points.length} workouts
						</Text>
					</div>
					<Text size="xs" c="dimmed">
						{units}-equivalent
					</Text>
				</Group>
				{points.length ? (
					<svg
						viewBox={`0 0 ${chart.width} ${chart.height}`}
						role="img"
						aria-label="Training volume over recent workouts"
						style={{ width: "100%", overflow: "visible" }}
					>
						{[0, 0.5, 1].map((ratio) => {
							const y = chart.pad.top + (chart.height - chart.pad.top - chart.pad.bottom) * ratio;
							return (
								<g key={ratio}>
									<line
										x1={chart.pad.left}
										x2={chart.width - chart.pad.right}
										y1={y}
										y2={y}
										stroke="var(--mantine-color-gray-3)"
										strokeDasharray="4 5"
									/>
									<text
										x={chart.pad.left - 8}
										y={y + 4}
										textAnchor="end"
										fill="var(--mantine-color-dimmed)"
										fontSize="11"
									>
										{Math.round(chart.max * (1 - ratio)).toString()}
									</text>
								</g>
							);
						})}
						{chart.coords.length > 1 && (
							<polyline
								fill="none"
								stroke="var(--mantine-color-indigo-6)"
								strokeWidth="3"
								strokeLinecap="round"
								strokeLinejoin="round"
								points={chart.coords.map(({ x, y }) => `${x},${y}`).join(" ")}
							/>
						)}
						{chart.coords.map(({ x, y }, index) => (
							<g key={points[index].date}>
								<circle
									cx={x}
									cy={y}
									r="5"
									fill="var(--mantine-color-indigo-6)"
									role="img"
									aria-label={`${dateLabel(points[index].date)}: ${Math.round(points[index].volume).toString()} ${units}-equivalent`}
								/>
							</g>
						))}
						{chart.coords
							.filter(
								(_, index) =>
									index === 0 ||
									index === chart.coords.length - 1 ||
									index === Math.floor(chart.coords.length / 2),
							)
							.map(({ x }, index) => {
								const pointIndex =
									index === 0
										? 0
										: index === 1 && chart.coords.length > 2
											? Math.floor(chart.coords.length / 2)
											: chart.coords.length - 1;
								return (
									<text
										key={pointIndex}
										x={x}
										y={chart.height - 8}
										textAnchor="middle"
										fill="var(--mantine-color-dimmed)"
										fontSize="11"
									>
										{dateLabel(points[pointIndex].date)}
									</text>
								);
							})}
					</svg>
				) : (
					<Text c="dimmed" py="xl" ta="center">
						Log a weighted set to start building your chart.
					</Text>
				)}
			</Stack>
		</Card>
	);
}
