#!/bin/sh
# 오른쪽 화면(아티팩트 「*** 설교 동역자」)용 파일 만들기 → /home/claude/sermon-art
# 쓰는 법: sh sermon/art.sh  (그다음 index.html·store.js·core.js·sermon.js·sermon.css·i18n.js 를 아티팩트에 올림 — index.html 도 꼭 함께: 버전 표시가 바뀌어야 새 파일을 읽음)
A=/home/claude/sermon-art; S=$(dirname "$0"); mkdir -p $A
cp $S/base.css $S/sermon.css $S/i18n.js $S/store.js $A/
sed "s#\.\./bible/#bible/#g; s#\.\./rcl\.json#rcl.json#; s#\.\./wk52\.json#wk52.json#; s#\.\./sermons\.json#sermons.json#" $S/core.js > $A/core.js
sed "s#fetch('\.\./catalog\.json'#fetch('catalog.json'#; s#href=\"\.\./\"#href=\"https://j63cho.github.io/Chanyang-media/\"#g; s#window.open('\.\./'#window.open('https://j63cho.github.io/Chanyang-media/'#g; s#s?'\.\./'+s:''#s?s:''#" $S/sermon.js > $A/sermon.js
sed 's#<link rel="manifest" href="manifest.webmanifest">##; s#<title>설교 동역자</title>#<title>*** 설교 동역자</title>#' $S/index.html > $A/index.html
grep -c "\.\./" $A/core.js $A/sermon.js $A/index.html
