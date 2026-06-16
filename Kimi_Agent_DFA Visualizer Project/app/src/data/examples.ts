import type { ExampleDFA } from '@/types/dfa';

export const exampleDFAs: ExampleDFA[] = [
  {
    id: 'ends-with-ab',
    title: 'Ends With "ab"',
    description: 'Accepts all strings over {a, b} that end with the substring \'ab\'. Example: \'ab\', \'aab\', \'bab\', \'aaab\'.',
    alphabet: ['a', 'b'],
    dfa: {
      states: [
        { id: 'q0', name: 'q0', x: 150, y: 200, isStart: true, isAccept: false },
        { id: 'q1', name: 'q1', x: 350, y: 200, isStart: false, isAccept: false },
        { id: 'q2', name: 'q2', x: 550, y: 200, isStart: false, isAccept: true },
      ],
      transitions: [
        { id: 't0', source: 'q0', target: 'q1', symbols: ['a'] },
        { id: 't1', source: 'q0', target: 'q0', symbols: ['b'] },
        { id: 't2', source: 'q1', target: 'q1', symbols: ['a'] },
        { id: 't3', source: 'q1', target: 'q2', symbols: ['b'] },
        { id: 't4', source: 'q2', target: 'q1', symbols: ['a'] },
        { id: 't5', source: 'q2', target: 'q0', symbols: ['b'] },
      ],
    },
    acceptedExamples: ['ab', 'aab', 'bab', 'aaab', 'abab'],
    rejectedExamples: ['a', 'b', 'ba', 'aba', 'bbb'],
  },
  {
    id: 'even-ones',
    title: 'Even Number of 1s',
    description: 'Accepts binary strings containing an even number of 1s. Two states track parity. Example: \'00\', \'11\', \'1010\', \'1111\'.',
    alphabet: ['0', '1'],
    dfa: {
      states: [
        { id: 'q0', name: 'q0', x: 200, y: 200, isStart: true, isAccept: true },
        { id: 'q1', name: 'q1', x: 450, y: 200, isStart: false, isAccept: false },
      ],
      transitions: [
        { id: 't0', source: 'q0', target: 'q0', symbols: ['0'] },
        { id: 't1', source: 'q0', target: 'q1', symbols: ['1'] },
        { id: 't2', source: 'q1', target: 'q1', symbols: ['0'] },
        { id: 't3', source: 'q1', target: 'q0', symbols: ['1'] },
      ],
    },
    acceptedExamples: ['00', '11', '1010', '1111', '0'],
    rejectedExamples: ['1', '01', '10', '111', '0101'],
  },
  {
    id: 'divisible-by-3',
    title: 'Binary Divisible by 3',
    description: 'Accepts binary strings representing numbers divisible by 3. Uses 3 states for remainders 0, 1, and 2. Example: \'0\', \'11\', \'110\', \'1001\'.',
    alphabet: ['0', '1'],
    dfa: {
      states: [
        { id: 'q0', name: 'q0', x: 350, y: 100, isStart: true, isAccept: true },
        { id: 'q1', name: 'q1', x: 150, y: 300, isStart: false, isAccept: false },
        { id: 'q2', name: 'q2', x: 550, y: 300, isStart: false, isAccept: false },
      ],
      transitions: [
        { id: 't0', source: 'q0', target: 'q0', symbols: ['0'] },
        { id: 't1', source: 'q0', target: 'q1', symbols: ['1'] },
        { id: 't2', source: 'q1', target: 'q2', symbols: ['0'] },
        { id: 't3', source: 'q1', target: 'q0', symbols: ['1'] },
        { id: 't4', source: 'q2', target: 'q1', symbols: ['0'] },
        { id: 't5', source: 'q2', target: 'q2', symbols: ['1'] },
      ],
    },
    acceptedExamples: ['0', '11', '110', '1001', '1111'],
    rejectedExamples: ['1', '10', '101', '111', '1000'],
  },
  {
    id: 'contains-101',
    title: 'Contains Substring "101"',
    description: 'Accepts binary strings containing \'101\' as a substring. Four states progressively match the pattern. Example: \'101\', \'1101\', \'1010\', \'11101\'.',
    alphabet: ['0', '1'],
    dfa: {
      states: [
        { id: 'q0', name: 'q0', x: 100, y: 200, isStart: true, isAccept: false },
        { id: 'q1', name: 'q1', x: 250, y: 200, isStart: false, isAccept: false },
        { id: 'q2', name: 'q2', x: 400, y: 200, isStart: false, isAccept: false },
        { id: 'q3', name: 'q3', x: 550, y: 200, isStart: false, isAccept: true },
      ],
      transitions: [
        { id: 't0', source: 'q0', target: 'q0', symbols: ['0'] },
        { id: 't1', source: 'q0', target: 'q1', symbols: ['1'] },
        { id: 't2', source: 'q1', target: 'q2', symbols: ['0'] },
        { id: 't3', source: 'q1', target: 'q1', symbols: ['1'] },
        { id: 't4', source: 'q2', target: 'q0', symbols: ['0'] },
        { id: 't5', source: 'q2', target: 'q3', symbols: ['1'] },
        { id: 't6', source: 'q3', target: 'q3', symbols: ['0', '1'] },
      ],
    },
    acceptedExamples: ['101', '1101', '1010', '11101', '0101'],
    rejectedExamples: ['0', '1', '10', '11', '100', '110'],
  },
  {
    id: 'starts-with-10',
    title: 'Starts With "10"',
    description: 'Accepts binary strings that begin with \'10\'. Uses a trap state for invalid prefixes. Example: \'10\', \'100\', \'101\', \'1000\'.',
    alphabet: ['0', '1'],
    dfa: {
      states: [
        { id: 'q0', name: 'q0', x: 100, y: 150, isStart: true, isAccept: false },
        { id: 'q1', name: 'q1', x: 300, y: 150, isStart: false, isAccept: false },
        { id: 'q2', name: 'q2', x: 500, y: 150, isStart: false, isAccept: true },
        { id: 'qT', name: 'qT', x: 300, y: 350, isStart: false, isAccept: false },
      ],
      transitions: [
        { id: 't0', source: 'q0', target: 'q1', symbols: ['1'] },
        { id: 't1', source: 'q0', target: 'qT', symbols: ['0'] },
        { id: 't2', source: 'q1', target: 'q2', symbols: ['0'] },
        { id: 't3', source: 'q1', target: 'qT', symbols: ['1'] },
        { id: 't4', source: 'q2', target: 'q2', symbols: ['0', '1'] },
        { id: 't5', source: 'qT', target: 'qT', symbols: ['0', '1'] },
      ],
    },
    acceptedExamples: ['10', '100', '101', '1000', '10101'],
    rejectedExamples: ['0', '1', '00', '01', '11'],
  },
];
