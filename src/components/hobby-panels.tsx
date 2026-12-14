export type HobbyId = "workout" | "movie" | "music" | "drive" | "travel" | "game";

function HobbyDetail({ label, title, summary, detail }: {
  label: string;
  title: string;
  summary: string;
  detail: string;
}) {
  return (
    <details className="detail">
      <summary>
        <span className="d-kicker">{label}</span>
        <strong className="detail-title">{title}</strong>
        <span className="d-short">{summary}</span>
        <span className="d-toggle"><span>자세히 보기 +</span><span>접기 −</span></span>
      </summary>
      <p className="d-more">{detail}</p>
    </details>
  );
}

export function HobbyPanels({ active }: { active: HobbyId }) {
  return (
    <>
      <section className={active === "workout" ? "panel active" : "panel"} hidden={active !== "workout"} id="panel-workout" role="tabpanel" tabIndex={0} aria-labelledby="tab-workout">
      <div className="panel-head">
        <h2>운동 — <span className="accent-workout">평일 아침을 여는 루틴</span></h2>
        <p>월요일부터 금요일까지, 출근 전 오전에 유산소 위주로 약 1시간 운동합니다. 화려한 기록보다 매일 같은 시간에 몸을 깨우는 꾸준함 쪽에 가까운 취미예요.</p>
      </div>
      <div className="layout">
        <div className="card main-card">
          <h3>평일 아침 루틴</h3>
          <ol className="timeline">
            <li><span className="time">약 27분</span><span className="dot"></span><span className="what"><b>러닝머신 달리기</b><span>속도 9.5로 4km. 숨이 차오를 때쯤 하루가 시작되는 느낌이 듭니다.</span></span></li>
            <li><span className="time">1km</span><span className="dot"></span><span className="what"><b>경사 걷기</b><span>속도 6, 경사 8로 1km. 달리기로 오른 심박을 천천히 가라앉히는 구간입니다.</span></span></li>
            <li><span className="time">25분</span><span className="dot"></span><span className="what"><b>사이클</b><span>강도 4로 25분. 음악을 들으며 마무리하는, 루틴에서 가장 여유 있는 시간입니다.</span></span></li>
            <li><span className="time">오후 5시</span><span className="dot"></span><span className="what"><b>근력 운동</b><span>요일을 나눠서 합니다. 월요일은 가슴, 화요일은 등 운동을 오후 5시에 챙깁니다.</span></span></li>
          </ol>
        </div>
        <aside className="card side-card">
          <h3>이 취미를 한 줄로</h3>
          <ul>
            <li><b>언제</b> — 평일 오전, 출근 전</li>
            <li><b>구성</b> — 유산소 약 1시간 + 요일별 근력</li>
            <li><b>스타일</b> — 무리하지 않고, 거르지 않게</li>
          </ul>
          <p className="note">체중 관리도 운동을 이어 가는 이유 중 하나입니다. 다만 저녁 반주가 방해가 될 때가 있어서, 평일 음주량을 조절하려고 노력하는 중이에요.</p>
        </aside>
      </div>
      <div className="details-grid">
        <HobbyDetail
          label="왜 아침인가"
          title="하루의 첫 약속"
          summary="저녁에는 변수가 많아 아침으로 고정했습니다."
          detail="일찍 출근하는 편이라 오전 시간을 쓰는 게 생활 리듬과 잘 맞습니다. 운동을 마치고 나면 그날 해야 할 일 하나를 이미 끝낸 기분으로 하루를 시작할 수 있어요."
        />
        <HobbyDetail
          label="유산소 위주인 이유"
          title="땀 흘리는 쪽이 잘 맞아요"
          summary="달리고, 걷고, 페달을 밟는 단순한 반복이 좋습니다."
          detail="복잡한 동작보다 일정한 리듬으로 오래 움직이는 운동이 머리를 비우는 데 도움이 됩니다. 달리는 동안은 일 생각을 잠시 내려놓을 수 있어요."
        />
        <HobbyDetail
          label="근력 운동"
          title="요일을 나눠서 가볍게"
          summary="월요일 가슴, 화요일 등 — 부위를 나눠 챙깁니다."
          detail="유산소가 중심이라 근력은 욕심내지 않고 정해진 요일에 정해진 부위만 합니다. 루틴이 단순해야 오래 이어 갈 수 있다고 생각해요."
        />
      </div>
    </section>

      <section className={active === "movie" ? "panel active" : "panel"} hidden={active !== "movie"} id="panel-movie" role="tabpanel" tabIndex={0} aria-labelledby="tab-movie">
      <div className="panel-head">
        <h2>영화 — <span className="accent-movie">주말, 집에서 쉬며 보는 한 편</span></h2>
        <p>주말에는 집에서 쉬는 것을 좋아합니다. 그 쉼의 중심에 영화가 있어요. 극장 나들이보다, 집에서 편하게 한 편을 골라 끝까지 몰입하는 쪽이 더 잘 맞습니다.</p>
      </div>
      <div className="layout">
        <div className="card main-card">
          <h3>영화를 보는 방식</h3>
          <p>고르는 기준은 그날의 기분입니다. <b>가볍게 웃고 싶은 날</b>도 있고, <b>이야기 속에 깊이 빠져들고 싶은 날</b>도 있고, 보고 난 뒤 <b>여운이 길게 남는 영화</b>가 끌리는 날도 있어요.</p>
          <p>한 편을 틀면 중간에 딴짓을 하기보다 끝까지 보는 편입니다. 영화가 끝나고 나서 장면이나 대사를 곱씹는 시간까지 포함해서 영화 감상이라고 생각해요.</p>
        </div>
        <aside className="card side-card">
          <h3>이 취미를 한 줄로</h3>
          <ul>
            <li><b>언제</b> — 주로 주말, 집에서</li>
            <li><b>방식</b> — 한 편을 골라 끝까지 몰입</li>
            <li><b>스타일</b> — 기분 따라 고르는 편</li>
          </ul>
          <p className="note">주말 일정이 없어도 아쉽지 않은 이유 중 하나입니다. 집에서 영화 한 편이면 충분히 충전되는 타입이에요.</p>
        </aside>
      </div>
      <div className="details-grid">
        <HobbyDetail
          label="취향 1"
          title="몰입되는 이야기"
          summary="전개가 궁금해서 눈을 못 떼는 영화를 좋아합니다."
          detail="반전이 있거나 세계관이 단단한 이야기는 보는 내내 다른 생각이 안 납니다. 일주일의 피로를 잊는 데 이만한 게 없어요."
        />
        <HobbyDetail
          label="취향 2"
          title="여운이 남는 드라마"
          summary="보고 난 뒤 며칠 생각나는 영화도 챙겨 봅니다."
          detail="사람 사이의 관계나 선택의 순간을 그린 이야기는 끝나고 나서도 장면이 떠오릅니다. 조용히 혼자 보기 좋은 영화들이에요."
        />
        <HobbyDetail
          label="취향 3"
          title="가볍게 웃는 코미디"
          summary="머리를 비우고 싶을 땐 고민 없이 웃긴 영화로."
          detail="한 주 동안 쌓인 긴장을 풀 때는 가벼운 영화가 최고입니다. 별생각 없이 웃고 나면 주말이 제대로 시작되는 기분이에요."
        />
      </div>
    </section>

      <section className={active === "music" ? "panel active" : "panel"} hidden={active !== "music"} id="panel-music" role="tabpanel" tabIndex={0} aria-labelledby="tab-music">
      <div className="panel-head">
        <h2>음악감상 — <span className="accent-music">상황마다 배경이 되는 소리</span></h2>
        <p>음악은 따로 시간을 내서 듣기보다, 일상의 장면마다 함께 있는 취미입니다. 운동할 때, 드라이브할 때, 집에서 쉴 때 — 음악이 있으면 같은 시간도 다르게 느껴져요.</p>
      </div>
      <div className="layout">
        <div className="card main-card">
          <h3>음악이 있는 장면들</h3>
          <p><b>사이클을 탈 때</b>는 리듬이 일정한 곡이 페달과 잘 맞고, <b>드라이브할 때</b>는 창밖 풍경과 어울리는 곡이 운전을 더 즐겁게 만듭니다.</p>
          <p><b>집에서 쉬는 주말</b>에는 볼륨을 낮추고 배경처럼 깔아 두는 편입니다. 무언가를 하면서 듣는 음악도, 아무것도 안 하면서 듣는 음악도 각자 좋습니다.</p>
        </div>
        <aside className="card side-card">
          <h3>이 취미를 한 줄로</h3>
          <ul>
            <li><b>언제</b> — 운동, 드라이브, 주말 휴식</li>
            <li><b>방식</b> — 상황에 맞춰 골라 듣기</li>
            <li><b>스타일</b> — 배경처럼 자연스럽게</li>
          </ul>
          <p className="note">다른 취미와 늘 붙어 다니는 취미입니다. 운동 탭의 사이클, 드라이브 탭의 밤길 — 그 장면마다 음악이 있어요.</p>
        </aside>
      </div>
      <div className="details-grid">
        <HobbyDetail
          label="장면 1"
          title="운동할 때"
          summary="리듬이 있으면 25분이 짧게 느껴집니다."
          detail="유산소 운동은 단조로울 수 있어서 음악이 페이스를 잡아 줍니다. 곡이 바뀌는 타이밍이 구간을 나누는 기준이 되기도 해요."
        />
        <HobbyDetail
          label="장면 2"
          title="드라이브할 때"
          summary="운전과 음악은 한 세트입니다."
          detail="같은 길도 어떤 곡을 트느냐에 따라 분위기가 달라집니다. 드라이브의 절반은 음악이 만든다고 해도 과장이 아니에요."
        />
        <HobbyDetail
          label="장면 3"
          title="집에서 쉴 때"
          summary="주말의 배경음악처럼 낮게 깔아 둡니다."
          detail="요리를 하거나 영화를 고르거나, 그냥 소파에 앉아 있을 때 음악이 있으면 집이 한결 편안해집니다. 쉼의 밀도를 높여 주는 요소예요."
        />
      </div>
    </section>

      <section className={active === "drive" ? "panel active" : "panel"} hidden={active !== "drive"} id="panel-drive" role="tabpanel" tabIndex={0} aria-labelledby="tab-drive">
      <div className="panel-head">
        <h2>드라이브 — <span className="accent-drive">목적지보다 달리는 시간</span></h2>
        <p>금천구에 살고 판교로 출근합니다. 운전은 이동 수단이기도 하지만, 주말에는 그 자체로 즐기는 취미예요. 음악을 틀고 도로를 달리는 시간에 머리가 정리됩니다.</p>
      </div>
      <div className="layout">
        <div className="card main-card">
          <h3>드라이브를 즐기는 방식</h3>
          <p>꼭 멀리 가야 드라이브는 아닙니다. <b>익숙한 길을 천천히 달리는 것</b>만으로도 기분 전환이 돼요. 창밖 풍경이 흘러가고, 좋아하는 음악이 나오고, 아무 생각 없이 운전대만 잡는 시간이 좋습니다.</p>
          <p>생각이 복잡할 때일수록 드라이브가 도움이 됩니다. 달리다 보면 머릿속이 정리되고, 돌아올 때쯤엔 마음이 가벼워져 있어요.</p>
        </div>
        <aside className="card side-card">
          <h3>이 취미를 한 줄로</h3>
          <ul>
            <li><b>언제</b> — 주말, 머리를 식히고 싶을 때</li>
            <li><b>방식</b> — 음악과 함께 천천히 달리기</li>
            <li><b>스타일</b> — 목적지보다 과정 중심</li>
          </ul>
          <p className="note">음악감상과 가장 잘 붙는 취미입니다. 드라이브 플레이리스트가 따로 있을 정도예요 — 라고 하면 과장이고, 결국 듣는 곡은 그날 기분 따라 정해집니다.</p>
        </aside>
      </div>
      <div className="details-grid">
        <HobbyDetail
          label="좋은 점 1"
          title="머리가 비워지는 시간"
          summary="운전에만 집중하면 잡생각이 줄어듭니다."
          detail="도로와 앞차에만 신경 쓰는 단순한 집중이 오히려 휴식이 됩니다. 복잡한 한 주를 보낸 뒤에 특히 효과적이에요."
        />
        <HobbyDetail
          label="좋은 점 2"
          title="풍경이 바뀌는 재미"
          summary="같은 길도 시간대마다 다르게 보입니다."
          detail="낮의 길, 노을 지는 길, 밤의 길은 분위기가 전혀 다릅니다. 그래서 같은 코스를 달려도 지루하지 않아요."
        />
        <HobbyDetail
          label="좋은 점 3"
          title="혼자만의 공간"
          summary="차 안은 작은 개인 공간입니다."
          detail="누구와도 말하지 않고, 좋아하는 음악을 원하는 볼륨으로 들을 수 있는 공간. 그 독립감이 드라이브를 계속 찾게 만듭니다."
        />
      </div>
    </section>

      <section className={active === "travel" ? "panel active" : "panel"} hidden={active !== "travel"} id="panel-travel" role="tabpanel" tabIndex={0} aria-labelledby="tab-travel">
      <div className="panel-head">
        <h2>여행 — <span className="accent-travel">가끔은, 훌쩍 떠나는 쪽</span></h2>
        <p>주말은 주로 집에서 쉬지만, 가끔은 여행으로 환경을 바꾸는 것도 좋아합니다. 빡빡한 일정표보다, 낯선 곳에서 천천히 걷고 맛있는 것을 먹는 쪽이 취향에 맞아요.</p>
      </div>
      <div className="layout">
        <div className="card main-card">
          <h3>여행을 대하는 스타일</h3>
          <p>여행에서 중요하게 여기는 건 <b>많이 보는 것보다 잘 쉬는 것</b>입니다. 명소를 빠짐없이 도는 일정보다는, 동네를 산책하고 카페에 앉아 있는 여유가 있는 여행이 기억에 오래 남아요.</p>
          <p>드라이브와도 이어지는 취미입니다. 차로 이동하며 풍경이 바뀌는 과정 자체를 즐기는 편이라, 이동이 긴 여행도 크게 부담스럽지 않습니다.</p>
        </div>
        <aside className="card side-card">
          <h3>이 취미를 한 줄로</h3>
          <ul>
            <li><b>언제</b> — 가끔, 환기가 필요할 때</li>
            <li><b>방식</b> — 여유 있는 일정으로 천천히</li>
            <li><b>스타일</b> — 걷기 · 풍경 · 맛있는 음식</li>
          </ul>
          <p className="note">집에서 쉬는 주말과 떠나는 주말, 둘 다 필요합니다. 여행은 일상의 리듬을 리셋하는 장치에 가까워요.</p>
        </aside>
      </div>
      <div className="details-grid">
        <HobbyDetail
          label="스타일 1"
          title="걷기 좋은 곳"
          summary="골목과 산책로가 있는 여행지를 좋아합니다."
          detail="차로만 이동하는 여행보다 직접 걸어야 그곳의 분위기가 느껴집니다. 평소 운동으로 다져 둔 체력이 여기서도 쓰여요."
        />
        <HobbyDetail
          label="스타일 2"
          title="바다와 풍경"
          summary="탁 트인 풍경 앞에서 멍하니 있는 시간이 좋습니다."
          detail="바다나 노을 같은 풍경은 사진보다 눈으로 보는 게 낫습니다. 아무것도 안 하고 풍경만 보는 시간도 여행의 일부예요."
        />
        <HobbyDetail
          label="스타일 3"
          title="그 동네의 음식"
          summary="여행지에서는 그곳에서만 먹는 음식을 찾습니다."
          detail="시장 구경과 지역 음식은 여행의 하이라이트 중 하나입니다. 가끔 집에서 요리하는 취미와도 이어지는 관심사예요."
        />
      </div>
    </section>

      <section className={active === "game" ? "panel active" : "panel"} hidden={active !== "game"} id="panel-game" role="tabpanel" tabIndex={0} aria-labelledby="tab-game">
      <div className="panel-head">
        <h2>게임 — <span className="accent-game">집에서 몰입하는 또 다른 세계</span></h2>
        <p>주말에 집에서 쉬면서 게임을 즐깁니다. 영화 추천을 받아 놓고도 그날은 게임이 더 끌려서 GTA를 켠 적이 있을 만큼, 기분에 따라 영화와 게임 사이에서 쉼의 방식이 갈려요.</p>
      </div>
      <div className="layout">
        <div className="card main-card">
          <h3>게임을 즐기는 방식</h3>
          <p>경쟁하며 이기는 것보다 <b>세계 안에 들어가서 노는 감각</b>을 좋아합니다. 오픈월드를 돌아다니며 하고 싶은 대로 움직이는 자유도가 있는 게임이 잘 맞아요.</p>
          <p>평일에는 운동과 일로 리듬을 만들고, 주말에는 게임으로 완전히 다른 세계에 다녀오는 것 — 그 대비가 이 취미의 재미입니다.</p>
        </div>
        <aside className="card side-card">
          <h3>이 취미를 한 줄로</h3>
          <ul>
            <li><b>언제</b> — 주말, 집에서 쉴 때</li>
            <li><b>방식</b> — 혼자 몰입해서 즐기기</li>
            <li><b>스타일</b> — 자유롭게 돌아다니는 게임 선호</li>
          </ul>
          <p className="note">영화와 같은 자리에 있는 취미입니다. 어느 쪽을 고를지는 그날의 기분이 정해요.</p>
        </aside>
      </div>
      <div className="details-grid">
        <HobbyDetail
          label="취향 1"
          title="오픈월드의 자유도"
          summary="정해진 길보다, 돌아다니는 재미가 있는 게임."
          detail="메인 스토리만 따라가기보다 세계를 구경하며 딴짓하는 시간이 더 즐거울 때가 많습니다. 드라이브 취향과도 닮은 구석이 있어요 — 게임 속에서도 결국 달리고 있으니까요."
        />
        <HobbyDetail
          label="취향 2"
          title="혼자 몰입하기"
          summary="주말의 게임은 혼자만의 시간입니다."
          detail="누군가와 겨루기보다 내 페이스로 즐기는 쪽이 쉼에 가깝습니다. 켜고 끄는 것도 내 마음대로인 게 주말 게임의 장점이에요."
        />
        <HobbyDetail
          label="취향 3"
          title="영화와 번갈아"
          summary="그날 기분에 따라 영화와 게임 중 하나를 고릅니다."
          detail="이야기를 보고 싶은 날은 영화, 직접 움직이고 싶은 날은 게임. 두 취미가 주말의 쉼을 나눠 맡고 있습니다."
        />
      </div>
    </section>
    </>
  );
}
