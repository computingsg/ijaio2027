var modules = window.ijTasks.mount(document.getElementById('modules'), window.STAGE5_ENRICHMENT, {
  id: 'e5', stage: 5, deep: '#471DA8', line: '#DED3F7', word: 'Module', set: 'Practice'
});
document.getElementById('again').addEventListener('click', function () {
  modules.reset();
  window.scrollTo({ top: 0 });
});
