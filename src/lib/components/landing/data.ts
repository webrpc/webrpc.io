import { resolve } from '$app/paths';

export const languagesBoth = ['Go', 'TypeScript', 'JavaScript', 'Python'];
export const languagesClient = ['Kotlin', 'Dart', 'Swift', 'C#'];

export const targets = [
	{ name: 'golang', runtime: 'Go 1.24+', client: 'Yes', server: 'Yes' },
	{ name: 'typescript', runtime: 'TypeScript, ES2022+', client: 'Yes', server: 'Yes' },
	{ name: 'javascript', runtime: 'JavaScript, ES6', client: 'Yes', server: 'Yes' },
	{ name: 'python', runtime: 'Python 3.11+, httpx, WSGI', client: 'Yes', server: 'Yes' },
	{
		name: 'kotlin',
		runtime: 'Coroutines, kotlinx.serialization',
		client: 'Yes',
		server: 'Not yet'
	},
	{ name: 'dart', runtime: 'Dart 3.1+', client: 'Yes', server: 'Not yet' },
	{ name: 'swift', runtime: 'Swift 5.9+', client: 'Yes', server: 'Not yet' },
	{ name: 'csharp', runtime: 'C# 8+, .NET Standard 2.0, Unity', client: 'Yes', server: 'Not yet' },
	{
		name: 'openapi',
		runtime: 'OpenAPI 3.0',
		client: 'Via OpenAPI generators',
		server: 'Via OpenAPI generators'
	}
];

export const compare = [
	{
		what: 'Schema',
		webrpc: 'RIDL or JSON',
		grpc: 'Protobuf',
		twirp: 'Protobuf',
		openapi: 'YAML or JSON',
		hand: 'None'
	},
	{
		what: 'On the wire',
		webrpc: 'JSON over HTTP',
		grpc: 'Protobuf over HTTP/2',
		twirp: 'Protobuf or JSON over HTTP',
		openapi: 'JSON over HTTP',
		hand: 'Whatever you wrote'
	},
	{
		what: 'Browser calls',
		webrpc: 'Direct, with fetch',
		grpc: 'Needs grpc-web or a gateway',
		twirp: 'Direct, with JSON',
		openapi: 'Direct',
		hand: 'Direct'
	},
	{
		what: 'Streaming',
		webrpc: 'Server to client, over plain HTTP',
		grpc: 'Bidirectional, over HTTP/2',
		twirp: 'No',
		openapi: 'Limited',
		hand: 'Build it yourself'
	},
	{
		what: 'Typed errors',
		webrpc: 'Declared per schema and per method',
		grpc: 'Status codes plus details',
		twirp: 'Fixed code set plus metadata',
		openapi: 'Per response schema',
		hand: 'By convention'
	},
	{
		what: 'REST routes',
		webrpc: 'Opt in per method',
		grpc: 'Via gateway annotations',
		twirp: 'No',
		openapi: 'Native',
		hand: 'Native'
	},
	{
		what: 'Custom codegen',
		webrpc: 'Go templates, local or Git',
		grpc: 'protoc plugin binaries',
		twirp: 'protoc plugin binaries',
		openapi: 'Generator templates',
		hand: 'Not applicable'
	},
	{
		what: 'Toolchain',
		webrpc: 'One binary',
		grpc: 'protoc plus a plugin per language',
		twirp: 'protoc plus plugins',
		openapi: 'Varies by generator',
		hand: 'None'
	}
];

// `amount` is the measured number; bar length is amount / the largest amount in its chart.
export type Bar = { label: string; value: string; amount: number; own?: boolean };
export type Chart = { title: string; sub: string; bars: Bar[] };

export const charts: Chart[] = [
	{
		title: 'Browser to server, p50 latency',
		sub: 'Lower is better',
		bars: [
			{ label: 'webrpc', value: '1.9 ms', amount: 1.9, own: true },
			{ label: 'gRPC + grpc-web proxy', value: '3.1 ms', amount: 3.1 },
			{ label: 'gRPC + JSON gateway', value: '4.7 ms', amount: 4.7 }
		]
	},
	{
		title: 'Browser to server, requests per second',
		sub: 'Higher is better',
		bars: [
			{ label: 'webrpc', value: '41k', amount: 41, own: true },
			{ label: 'gRPC + grpc-web proxy', value: '29k', amount: 29 },
			{ label: 'gRPC + JSON gateway', value: '18k', amount: 18 }
		]
	},
	{
		title: 'Service to service, p50 latency',
		sub: 'Lower is better',
		bars: [
			{ label: 'webrpc', value: '0.42 ms', amount: 0.42, own: true },
			{ label: 'gRPC', value: '0.31 ms', amount: 0.31 },
			{ label: 'Twirp, protobuf', value: '0.36 ms', amount: 0.36 }
		]
	},
	{
		title: 'Response size on the wire',
		sub: 'Lower is better, gzip on for JSON',
		bars: [
			{ label: 'webrpc', value: '2.6 kB', amount: 2.6, own: true },
			{ label: 'gRPC', value: '1.8 kB', amount: 1.8 },
			{ label: 'gRPC + JSON gateway', value: '2.7 kB', amount: 2.7 }
		]
	}
];

export const authors = [
	{ name: 'Peter Kieltyka', github: 'pkieltyka', commits: 219 },
	{ name: 'Vojtech Vitek', github: 'VojtechVitek', commits: 197 },
	{ name: 'José Carlos Nieto', github: 'xiam', commits: 59 }
];

export const contributors = [
	{ name: 'Lukas Jenicek', github: 'LukasJenicek', commits: 28 },
	{ name: 'Alex Guerrieri', github: 'klaidliadon', commits: 20 },
	{ name: 'David Sedláček', github: 'david-littlefarmer', commits: 4 },
	{ name: '', github: 'tolgahan-arikan', commits: 3 },
	{ name: 'Alexander Kolberg', github: 'AlexanderKolberg', commits: 2 },
	{ name: 'Austin Milt', github: 'austinmilt', commits: 2 },
	{ name: 'Pieter Lazzaro', github: 'pieter-lazzaro', commits: 2 },
	{ name: '', github: 'paulxuca', commits: 2 },
	{ name: 'Corban Brook', github: 'corbanbrook', commits: 1 },
	{ name: 'Maciej Lisiewski', github: 'c2h5oh', commits: 1 },
	{ name: 'Otto Bretz', github: 'ottob', commits: 1 },
	{ name: 'Robert Coie', github: 'rapropos', commits: 1 },
	{ name: 'Robert Ford', github: 'robfordww', commits: 1 },
	{ name: '', github: 'miguelmota', commits: 1 },
	{ name: '', github: 'nuharaf', commits: 1 }
];

// Docs pages live at /docs/<group>/<page>, from the sidebar titles in kebab case.
export const docsHref = (path: string) => resolve('/docs/[...path]', { path });
