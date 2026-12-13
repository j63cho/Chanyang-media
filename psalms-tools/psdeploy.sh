set -e
cd /home/claude/chanyang-media && git pull -q --rebase origin main; cd ../chanyang-app && git pull -q --rebase origin main
python3 /home/claude/chanyang-media/psalms-tools/pscat.py
cd /home/claude/chanyang-media
V=$(grep -o "?v=2026[0-9]*[a-z]" index.html | sort -u | tail -1 | cut -c4-); P=${V%?}; L=${V: -1}; N=$(python3 -c "print(chr(ord('$L')+1))")
sed -i "s/$V/$P$N/g" index.html; cp index.html ../chanyang-app/www/index.html; echo "$V -> $P$N"
M="Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01BJw8q4HBb8fa8E8o8qeCo5"
git add --sparse -A .; git commit -qm "시편 150 노래: 새 곡 추가

$M"; git push -q origin HEAD:main
cd ../chanyang-app; git add -A; git commit -qm "시편 새 곡

$M"; git push -q
