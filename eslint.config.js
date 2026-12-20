import stylistic from '@stylistic/eslint-plugin';

export default [
  {
    plugins: {
      '@stylistic': stylistic,
    },
    rules: {
      // 1. { 와 } 를 단독 줄에 배치 (Allman 스타일)
      '@stylistic/brace-style': ['error', 'allman', { allowSingleLine: false }],
      
      // 2. 객체 속성 사이에 줄바꿈 강제
      '@stylistic/object-property-newline': ['error', { allowAllPropertiesOnSameLine: false }],
      '@stylistic/object-curly-newline': ['error', { consistent: true, multiline: true, minProperties: 1 }],
      
      // 3. 배열 요소 사이에 줄바꿈 강제
      '@stylistic/array-element-newline': ['error', 'always'],
      '@stylistic/array-bracket-newline': ['error', { minItems: 1 }],
      
      // 4. 함수 매개변수 및 인자 쉼표마다 줄바꿈 강제
      '@stylistic/function-paren-newline': ['error', 'multiline-arguments'],
      '@stylistic/function-call-argument-newline': ['error', 'always'],
    },
  },
];
