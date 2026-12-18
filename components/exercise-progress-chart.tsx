"use client";

import { Card, Group, SegmentedControl, Stack, Text, Title } from "@mantine/core";
import { useMemo, useState } from "react";

export type ExerciseTrend = {
	date: string;
	bestWeight?: number;
	bestReps: number;
	volume: number;
};

type Metric = "weight" | "reps" | "volume";

export function ExerciseProgressChart({
	points,
	units,
}: {
	points: ExerciseTrend[];
	units: string;
}) {
	const [metric, setMetric] = useState<Metric>("weight");
	const chartData = useMemo(() => {
		const key = metric === "weight" ? "bestWeight" : metric === "reps" ? "bestReps" : "volume";
		return points.flatMap((point) => {
			const value = point[key];
			return typeof value === "number" ? [{ ...point, value }] : [];
		});
	}, [metric, points]);
	const title =
		metric === "weight"
			? `Best weight (${units})`
			: metric === "reps"
				? "Best reps in a set"
				: `Volume (${units} × reps)`;
	const width = 760;
	const height = 260;
	const pad = { top: 20, right: 24, bottom: 38, left: 54 };
	const max = Math.max(...chartData.map((point) => point.value), 1);
	const min = Math.min(...chartData.map((point) => point.value), 0);
	const range = Math.max(max - min, 1);
	const coords = chartData.map((point, index) => ({
		x:
			pad.left +
			(chartData.length < 2
				? (width - pad.left - pad.right) / 2
				: (index / (chartData.length - 1)) * (width - pad.left - pad.right)),
		y: pad.top + ((max - point.value) / range) * (height - pad.top - pad.bottom),
	}));
	const formatDate = (value: string) =>
		new Intl.DateTimeFormat("en-US", {
			month: "short",
			day: "numeric",
			timeZone: "UTC",
		}).format(new Date(value));
	return (
		<Card withBorder radius="xl" p="lg">
			<Stack gap="md">
				<Group justify="space-between" align="flex-start">
					<div>
						<Title order={3}>Progress trend</Title>
						<Text size="sm" c="dimmed">
							One point per completed workout · last {points.length}
						</Text>
					</div>
					<SegmentedControl
						value={metric}
						onChange={(value) => setMetric(value as Metric)}
						data={[
							{ label: "Weight", value: "weight" },
							{ label: "Reps", value: "reps" },
							{ label: "Volume", value: "volume" },
						]}
						size="xs"
					/>
				</Group>
				{chartData.length ? (
					<>
						<Text size="xs" c="dimmed">
							{title}
						</Text>
						<svg
							viewBox={`0 0 ${width} ${height}`}
							role="img"
							aria-label={`${title} over completed workouts`}
							style={{ width: "100%", overflow: "visible" }}
						>
							{[0, 0.5, 1].map((ratio) => {
								const y = pad.top + ratio * (height - pad.top - pad.bottom);
								const value = max - ratio * range;
								return (
									<g key={ratio}>
										<line
											x1={pad.left}
											x2={width - pad.right}
											y1={y}
											y2={y}
											stroke="var(--mantine-color-gray-3)"
											strokeDasharray="4 5"
										/>
										<text
											x={pad.left - 9}
											y={y + 4}
											textAnchor="end"
											fill="var(--mantine-color-dimmed)"
											fontSize="11"
										>
											{value.toFixed(1)}
										</text>
									</g>
								);
							})}
							{coords.length > 1 && (
								<polyline
									fill="none"
									stroke="var(--mantine-color-indigo-6)"
									strokeWidth="3"
									strokeLinecap="round"
									strokeLinejoin="round"
									points={coords.map(({ x, y }) => `${x},${y}`).join(" ")}
								/>
							)}
							{coords.map(({ x, y }, index) => (
								<g key={chartData[index].date}>
									<circle
										cx={x}
										cy={y}
										r="5"
										fill="var(--mantine-color-indigo-6)"
										role="img"
										aria-label={`${formatDate(chartData[index].date)}: ${chartData[index].value.toFixed(1)} ${metric === "weight" ? units : metric === "reps" ? "reps" : `${units} × reps`}`}
									/>
								</g>
							))}
							{[0, Math.floor((coords.length - 1) / 2), coords.length - 1]
								.filter((index, i, all) => all.indexOf(index) === i)
								.map((index) => (
									<text
										key={index}
										x={coords[index].x}
										y={height - 8}
										textAnchor="middle"
										fill="var(--mantine-color-dimmed)"
										fontSize="11"
									>
										{formatDate(chartData[index].date)}
									</text>
								))}
						</svg>
					</>
				) : (
					<Text c="dimmed" py="xl" ta="center">
						{points.length
							? "No weighted sets to chart for this measure yet."
							: "Log this exercise in a completed workout to start your trend."}
					</Text>
				)}
			</Stack>
		</Card>
	);
}
