from release import validate,check
def blocked(fn,*args):
 try:fn(*args)
 except (ValueError,KeyError):return
 raise RuntimeError('invalid input accepted')
check({'1':True,'2':False},{'1':True,'2':True})
blocked(check,{'1':True,'2':False},{'1':False,'2':True})
blocked(check,{'1':True,'2':False},{'1':True})
blocked(check,{'1':True},{'1':True,'2':False})
for patch in [dict(create=True),dict(address='東京都'),dict(source=''),dict(reason=''),dict(boundary={'town':'市のみ'})]:
 blocked(validate,dict(version='1',required=[],changes=[{'id':'1','source':'https://example.org','reason':'testing',**patch}]))
print('negative checks passed')
