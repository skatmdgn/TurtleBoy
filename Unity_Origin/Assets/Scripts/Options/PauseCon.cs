using UnityEngine;

public class PauseCon : MonoBehaviour
{
    public OpMainTxtCon txt;
    public MainSoundManager sm;

    public GameObject pauObj;

    private void Update()
    {
        if (Ninput.GetPauseDown(Setting.set.key[Setting.set.GetKeyIndexName("pauBt")]) && txt.match == 0)
        {
            if (!Setting.set.onPause)
                Setting.set.onPause = true;
            else if (Setting.set.onPause)
                Setting.set.onPause = false;

            sm.SetSource(Setting.set.onPause);
            pauObj.SetActive(!pauObj.activeSelf);
        }
    }
}
