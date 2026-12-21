import { Box, Card, Group, SimpleGrid, Skeleton, Stack } from "@mantine/core";

export type PageSkeletonVariant =
	| "generic"
	| "dashboard"
	| "exercise-library"
	| "exercise-detail"
	| "history"
	| "workout-summary"
	| "progress"
	| "settings"
	| "templates"
	| "template-editor"
	| "workout";

export function PageSkeleton({
	variant = "generic",
	includeAppChrome = false,
}: {
	variant?: PageSkeletonVariant;
	includeAppChrome?: boolean;
}) {
	return (
		<Box role="status" aria-label="Loading page" aria-busy="true">
			{includeAppChrome && (
				<Card withBorder radius="lg" mb="lg" p="md">
					<Group justify="space-between">
						<Group gap="sm">
							<Skeleton circle height={28} />
							<Skeleton width={112} height={22} />
						</Group>
						<Skeleton circle height={38} />
					</Group>
				</Card>
			)}
			<Stack gap="lg" maw={1080} mx="auto">
				{variant === "dashboard" && <DashboardSkeleton />}
				{variant === "exercise-library" && <ExerciseLibrarySkeleton />}
				{variant === "exercise-detail" && <ExerciseDetailSkeleton />}
				{variant === "history" && <HistorySkeleton />}
				{variant === "workout-summary" && <WorkoutSummarySkeleton />}
				{variant === "progress" && <ProgressSkeleton />}
				{variant === "settings" && <SettingsSkeleton />}
				{variant === "templates" && <TemplatesSkeleton />}
				{variant === "template-editor" && <TemplateEditorSkeleton />}
				{variant === "workout" && <WorkoutSkeleton />}
				{variant === "generic" && <GenericSkeleton />}
			</Stack>
		</Box>
	);
}

function PageHeading({ action = false }: { action?: boolean }) {
	return (
		<Group justify="space-between" align="flex-end">
			<div>
				<Skeleton width={112} height={12} mb="sm" />
				<Skeleton width="min(21rem, 72vw)" height={32} mb="sm" />
				<Skeleton width="min(34rem, 88vw)" height={14} />
			</div>
			{action && <Skeleton width={138} height={38} radius="md" />}
		</Group>
	);
}

function StatCards({ count = 3 }: { count?: number }) {
	return (
		<SimpleGrid cols={{ base: 1, sm: count }} spacing="md">
			{Array.from({ length: count }, (_, index) => (
				<Card key={index} withBorder radius="xl" p="md">
					<Group gap="sm" wrap="nowrap">
						<Skeleton circle height={42} />
						<Stack gap={7} style={{ flex: 1 }}>
							<Skeleton width="48%" height={11} />
							<Skeleton width="68%" height={20} />
						</Stack>
					</Group>
				</Card>
			))}
		</SimpleGrid>
	);
}

function PlaceholderCards({
	count = 4,
	columns = 2,
	height = 150,
}: {
	count?: number;
	columns?: number;
	height?: number;
}) {
	return (
		<SimpleGrid cols={{ base: 1, md: columns }} spacing="md">
			{Array.from({ length: count }, (_, index) => (
				<Card key={index} withBorder radius="xl" p="lg" mih={height}>
					<Stack gap="md">
						<Group justify="space-between">
							<Skeleton width="52%" height={20} />
							<Skeleton width={70} height={24} radius="xl" />
						</Group>
						<Skeleton height={13} width="86%" />
						<Skeleton height={13} width="63%" />
						<Group grow mt="xs">
							<Skeleton height={34} radius="md" />
							<Skeleton height={34} radius="md" />
						</Group>
					</Stack>
				</Card>
			))}
		</SimpleGrid>
	);
}

function DashboardSkeleton() {
	return (
		<>
			<PageHeading action />
			<StatCards />
			<PlaceholderCards count={2} columns={2} height={280} />
		</>
	);
}

function ExerciseLibrarySkeleton() {
	return (
		<>
			<PageHeading />
			<Card withBorder radius="xl" p="md">
				<Skeleton height={18} width="42%" />
			</Card>
			<SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
				{[0, 1, 2].map((index) => (
					<Skeleton key={index} height={40} radius="md" />
				))}
			</SimpleGrid>
			<PlaceholderCards count={9} columns={3} height={170} />
		</>
	);
}

function ExerciseDetailSkeleton() {
	return (
		<>
			<Skeleton width={120} height={30} radius="md" />
			<PageHeading />
			<StatCards />
			<Card withBorder radius="xl" p="lg">
				<Skeleton height={250} radius="md" />
			</Card>
			<PlaceholderCards count={3} columns={1} height={100} />
		</>
	);
}

function HistorySkeleton() {
	return (
		<>
			<PageHeading />
			<PlaceholderCards count={6} columns={2} height={210} />
		</>
	);
}

function WorkoutSummarySkeleton() {
	return (
		<>
			<Skeleton width={125} height={30} radius="md" />
			<Card withBorder radius="xl" p="lg">
				<Group gap="md">
					<Skeleton circle height={60} />
					<Stack>
						<Skeleton width={260} height={26} />
						<Skeleton width={200} height={14} />
					</Stack>
				</Group>
			</Card>
			<StatCards count={4} />
			<PlaceholderCards count={4} columns={2} height={250} />
		</>
	);
}

function ProgressSkeleton() {
	return (
		<>
			<PageHeading />
			<StatCards />
			<Card withBorder radius="xl" p="lg">
				<Skeleton height={250} radius="md" />
			</Card>
			<Card withBorder radius="xl" p="lg">
				<Stack gap="md">
					<Skeleton width={190} height={22} />
					{[0, 1, 2, 3].map((index) => (
						<Skeleton key={index} height={42} radius="md" />
					))}
				</Stack>
			</Card>
		</>
	);
}

function SettingsSkeleton() {
	return (
		<>
			<PageHeading />
			<Card withBorder radius="xl" p="lg">
				<Stack gap="lg">
					<Skeleton width={180} height={22} />
					<SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
						{[0, 1, 2, 3, 4, 5].map((index) => (
							<Skeleton key={index} height={42} radius="md" />
						))}
					</SimpleGrid>
					<Skeleton height={115} radius="md" />
					<Skeleton height={42} width={150} radius="md" />
				</Stack>
			</Card>
		</>
	);
}

function TemplatesSkeleton() {
	return (
		<>
			<PageHeading action />
			<PlaceholderCards count={6} columns={3} height={220} />
		</>
	);
}

function TemplateEditorSkeleton() {
	return (
		<>
			<PageHeading />
			<Card withBorder radius="xl" p="lg">
				<Stack gap="md">
					<Skeleton width={170} height={22} />
					<Skeleton height={42} />
					<Skeleton height={78} />
				</Stack>
			</Card>
			{[0, 1].map((index) => (
				<Card key={index} withBorder radius="xl" p="lg">
					<Stack gap="md">
						<Skeleton width="45%" height={22} />
						<Skeleton height={42} />
						{[0, 1, 2].map((set) => (
							<Skeleton key={set} height={46} radius="md" />
						))}
					</Stack>
				</Card>
			))}
		</>
	);
}

function WorkoutSkeleton() {
	return (
		<>
			<PageHeading />
			<Group>
				<Skeleton width={122} height={38} radius="md" />
				<Skeleton width={140} height={38} radius="md" />
			</Group>
			<SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing="md">
				{[0, 1, 2, 3, 4, 5].map((exercise) => (
					<Card key={exercise} withBorder radius="xl" p="md">
						<Stack gap="md">
							<Group>
								<Skeleton circle height={32} />
								<Skeleton width="62%" height={20} />
							</Group>
							{[0, 1, 2].map((set) => (
								<Skeleton key={set} height={58} radius="md" />
							))}
						</Stack>
					</Card>
				))}
			</SimpleGrid>
		</>
	);
}

function GenericSkeleton() {
	return (
		<>
			<PageHeading />
			<StatCards />
			<PlaceholderCards count={4} columns={2} height={180} />
		</>
	);
}
