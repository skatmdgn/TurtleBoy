using UnityEngine;

public class OpBtManager : MonoBehaviour
{
    public OpMainTxtCon txt;

    public GameObject main;
    public GameObject option;
    public GameObject opMain;
    public GameObject opPlay;
    public GameObject opAudio;
    public GameObject opControl;
    public GameObject defaultBt;

    public void CallOptionBt()
    {
        main.SetActive(!main.activeSelf);
        option.SetActive(!option.activeSelf);

        if (txt.match == 0)
            txt.match++;
    }

    public void CallGamePlayBt()
    {
        opMain.SetActive(!opMain.activeSelf);
        opPlay.SetActive(!opPlay.activeSelf);

        if (txt.match != 2)
        {
            txt.match = 2;
            txt.CngTxt();
        }
    }

    public void CallAudioBt()
    {
        opMain.SetActive(!opMain.activeSelf);
        opAudio.SetActive(!opAudio.activeSelf);

        if (txt.match != 3)
        {
            txt.match = 3;
            txt.CngTxt();
        }
    }

    public void CallControlsBt()
    {
        opMain.SetActive(!opMain.activeSelf);
        opControl.SetActive(!opControl.activeSelf);
        
        if (txt.match != 4)
        {
            txt.match = 4;
            txt.CngTxt();
            defaultBt.SetActive(true);
        }
    }

    public void CallBackBt()
    {
        if (txt.match == 1)
        {
            CallOptionBt();
            txt.match = 0;
            return;
        }

        if (txt.match == 2) CallGamePlayBt();
        else if (txt.match == 3) CallAudioBt();
        else if (txt.match == 4)
        {
            CallControlsBt();
            defaultBt.SetActive(false);
        }

        txt.match = 1;
        txt.CngTxt();
    }

    public void CallDefaultBt()
    {
        int i = Setting.set.GetAxisIndexName("xAxis");
        if (!Setting.set.um.onPad)
        {
            Setting.set.axis[i].miKey = KeyCode.LeftArrow;
            Setting.set.axis[i].plKey = KeyCode.RightArrow;
        }
        else
        {
            Setting.set.axis[i].padAxis = "JoystickAxis0";
            Setting.set.axis[i].invert = 1;
        }

        i = Setting.set.GetAxisIndexName("yAxis");
        if (!Setting.set.um.onPad)
        {
            Setting.set.axis[i].miKey = KeyCode.DownArrow;
            Setting.set.axis[i].plKey = KeyCode.UpArrow;
        }
        else
        {
            Setting.set.axis[i].padAxis = "JoystickAxis1";
            Setting.set.axis[i].invert = -1;
        }

        i = Setting.set.GetKeyIndexName("atkBt");
        if (!Setting.set.um.onPad)
            Setting.set.key[i].key = KeyCode.Z;
        else
            Setting.set.key[i].bt = KeyCode.JoystickButton1;

        i = Setting.set.GetKeyIndexName("itemBt");
        if (!Setting.set.um.onPad)
            Setting.set.key[i].key = KeyCode.X;
        else
            Setting.set.key[i].bt = KeyCode.JoystickButton0;

        i = Setting.set.GetKeyIndexName("pauBt");
        if (!Setting.set.um.onPad)
            Setting.set.key[i].key = KeyCode.Escape;
        else
            Setting.set.key[i].bt = KeyCode.JoystickButton9;

        Setting.set.SaveAxisSetting();
        Setting.set.SaveKeySetting();

        if (Setting.set.DefaultTxt != null) Setting.set.DefaultTxt();
        if (Setting.set.DefaultBt != null) Setting.set.DefaultBt();
    }
}
