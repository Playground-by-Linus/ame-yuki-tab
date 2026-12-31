import { useQuery } from '@tanstack/react-query'
import { ExtractFnReturnType, QueryConfig } from 'src/lib/react-query'
import { Ad } from '../types'

// 個人版不顯示廣告，也不向廣告伺服器送出請求。
const getAd = async (): Promise<Ad[]> => []

type QueryFnType = typeof getAd

type UseGetAdOptions = {
  keywords: string[]
  config?: QueryConfig<QueryFnType>
}
export const useGetAd = ({ keywords, config }: UseGetAdOptions) => {
  return useQuery<ExtractFnReturnType<QueryFnType>>({
    ...config,
    queryKey: ['ad', 'v4', keywords.join(',')],
    queryFn: () => getAd(),
  })
}
