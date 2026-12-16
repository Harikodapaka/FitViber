"use client";

import { useSyncExternalStore } from "react";

type LocalDateTimeProps = {
	value: string;
	format: "time" | "date" | "dateTime";
};

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function LocalDateTime({ value, format }: LocalDateTimeProps) {
	const isClient = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
	const date = new Date(value);
	const options: Intl.DateTimeFormatOptions =
		format === "time"
			? { hour: "numeric", minute: "2-digit" }
			: format === "date"
				? { weekday: "short", month: "short", day: "numeric", year: "numeric" }
				: { dateStyle: "medium", timeStyle: "short" };
	const text = isClient ? new Intl.DateTimeFormat(undefined, options).format(date) : "…";
	return <time dateTime={value}>{text}</time>;
}
