import { MY_LANGUAGES_OPTION } from '.'

export const ALL_LANGUAGES_OPTION = { label: '全部語言', value: 'global' }
export const MY_PROGRAMMING_LANGUAGES_OPTION = {
  label: '我的語言',
  value: MY_LANGUAGES_OPTION.value,
}

/** value 是 GitHub Trending 網址裡的語言代稱，也和「主題」設定裡同名語言的值一致。 */
export const PROGRAMMING_LANGUAGES = [
  { label: 'TypeScript', value: 'typescript' },
  { label: 'JavaScript', value: 'javascript' },
  { label: 'Python', value: 'python' },
  { label: 'Go', value: 'go' },
  { label: 'Rust', value: 'rust' },
  { label: 'Swift', value: 'swift' },
  { label: 'Kotlin', value: 'kotlin' },
  { label: 'Java', value: 'java' },
  { label: 'C++', value: 'c++' },
  { label: 'C#', value: 'c#' },
  { label: 'C', value: 'c' },
  { label: 'PHP', value: 'php' },
  { label: 'Ruby', value: 'ruby' },
  { label: 'Dart', value: 'dart' },
  { label: 'Shell', value: 'shell' },
  { label: 'HTML', value: 'html' },
  { label: 'CSS', value: 'css' },
]

export const isProgrammingLanguage = (value: string) =>
  PROGRAMMING_LANGUAGES.some((language) => language.value === value)
