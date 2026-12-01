import {afterEach,expect,test,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {MemoryRouter,Route,Routes} from 'react-router';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {AppLayout} from '../app/AppLayout';
import {HomePage} from './HomePage';
import {InsightsPage} from './InsightsPage';
import {AssetPage} from './AssetPage';
import {RoomPage} from './RoomPage';
import {EvidencePage} from './EvidencePage';
afterEach(()=>{cleanup();vi.restoreAllMocks()});
function page(path:string){render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[path]}><Routes><Route element={<AppLayout />}><Route path="/" element={<HomePage />}/><Route path="/insights" element={<InsightsPage />}/><Route path="/assets/:symbol" element={<AssetPage />}/><Route path="/assets/:symbol/evidence" element={<EvidencePage />}/><Route path="/rooms/:symbol" element={<RoomPage />}/></Route></Routes></MemoryRouter></QueryClientProvider>)}
test('처음 방문하면 기업 선택 화면을 보고 인사이트로 이동한다',()=>{page('/');expect(screen.getByRole('heading',{name:/관심 있는 기업부터/})).toBeInTheDocument();expect(screen.queryByRole('region',{name:'공시 요약'})).not.toBeInTheDocument();fireEvent.click(screen.getByRole('link',{name:/기업 둘러보기/}));expect(screen.getByRole('group',{name:'종목 선택'})).toBeInTheDocument();expect(screen.getByRole('navigation',{name:'주요 메뉴'}).querySelectorAll('a')).toHaveLength(4);expect(within(screen.getByRole('navigation',{name:'주요 메뉴'})).queryByRole('link',{name:'채팅'})).not.toBeInTheDocument()});
test('목록에서 기업과 시장 채팅을 고르고 차트는 로드하지 않는다',()=>{page('/insights');const group=screen.getByRole('group',{name:'종목 선택'});expect(within(group).getAllByRole('link')).toHaveLength(5);expect(within(group).getAllByRole('link',{name:/CAMT/})).toHaveLength(1);expect(document.querySelector('tv-advanced-chart')).toBeNull();expect(within(group).getByRole('link',{name:/QQQ/})).toHaveAttribute('href','/rooms/QQQ')});
test.each([['CAMT','https://www.camtek.com/investors/'],['AVGO','https://investors.broadcom.com/'],['SPCX','https://ir.spacex.com/']])('%s 상세는 원문 링크와 인사이트/채팅을 같은 영역에 둔다',(symbol,url)=>{page('/assets/'+symbol);expect(screen.getByRole('link',{name:/공식 IR 열기/})).toHaveAttribute('href',url);expect(document.querySelector('tv-advanced-chart')).toBeNull();fireEvent.click(within(screen.getByRole('navigation',{name:symbol+' 콘텐츠'})).getByRole('link',{name:'채팅'}));expect(screen.getByText('이 기업의 채팅은 아직 열리지 않았어요.')).toBeInTheDocument();expect(screen.getAllByRole('main')).toHaveLength(1)});
test('검색은 실제 지원 종목만 찾아 상세로 이동한다',()=>{page('/');fireEvent.change(screen.getByRole('searchbox'),{target:{value:'avgo'}});fireEvent.click(within(document.querySelector('.desk-search-results') as HTMLElement).getByRole('link'));expect(screen.getByRole('heading',{name:'AVGO'})).toBeInTheDocument();expect(screen.getByRole('searchbox')).toHaveValue('')});
test('채팅 연결 전에도 과장된 카드 대신 대화 영역과 간결한 상태를 표시한다',()=>{page('/rooms/QQQ');expect(screen.getByRole('heading',{name:'QQQ 채팅'})).toBeInTheDocument();expect(screen.getByText('지금은 채팅에 연결할 수 없어요.')).toBeInTheDocument();expect(screen.queryByRole('button',{name:'채팅 준비 중'})).not.toBeInTheDocument()});
test('경제 발표 원문 전환과 링크를 보존한다',()=>{page('/assets/QQQ/evidence');fireEvent.click(screen.getByRole('button',{name:'CPI'}));expect(screen.getByRole('link',{name:/노동통계국 발표 일정 열기/})).toHaveAttribute('href',expect.stringContaining('bls.gov'))});
test('지원하지 않는 기업 주소는 인사이트 목록으로 이동한다',()=>{page('/assets/INVALID');expect(screen.getByRole('group',{name:'종목 선택'})).toBeInTheDocument();expect(screen.queryByRole('heading',{name:'INVALID'})).not.toBeInTheDocument()});
