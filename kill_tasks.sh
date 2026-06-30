for id in 1350 1395 1488 1497 1503 1512 1545 1554 1560 1572 1581; do
  kill $(ps aux | grep "task-$id" | awk '{print $2}') 2>/dev/null
done
